import {transferCrypto} from '../../../BlockChainActions/Wallet';
import {getBalance} from '../../../BlockChainActions/getBalance';
import {ethers} from 'ethers';
import {
  applyAdminFundBalances,
  fetchAdminFundList,
  getCachedAdminFundList,
} from '../../../Global/Helper/adminFundBalances';
import {
  getMyStakesApi,
  getStakingAdminWalletApi,
  submitStakeApi,
  claimStakeApi,
} from '../../../api/Actions';
import {findWalletTokenForPool, buildPoolCurrencyDetails} from '../helpers/findWalletTokenForPool';
import {getWalletSlotAddresses} from '../helpers/getWalletSlotAddresses';
import {
  formatStakingVerifyError,
  isRetryableStakeSubmitError,
  normalizeStakeAmountForApi,
  pickAdminWalletForPool,
} from '../helpers/resolveStakingNetwork';

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const STAKES_CACHE_MS = 30000;

let adminWalletCache = null;
let adminWalletCacheAt = 0;
const ADMIN_WALLET_CACHE_MS = 60000;
const stakesBySlotCache = new Map();
const stakesBySlotInFlight = new Map();

function normalizeAddressKey(address) {
  return String(address || '').trim().toLowerCase();
}

function getWalletSlotStakeKey(walletList, walletIndex) {
  const addresses = getWalletSlotAddresses(walletList, walletIndex)
    .map(normalizeAddressKey)
    .filter(Boolean)
    .sort();
  return `${walletIndex}|${addresses.join('|')}`;
}

export function clearApiStakesCache() {
  stakesBySlotCache.clear();
}

async function fetchAllStakingAdminWallets({forceRefresh = false} = {}) {
  const cacheFresh =
    !forceRefresh &&
    adminWalletCache &&
    Date.now() - adminWalletCacheAt < ADMIN_WALLET_CACHE_MS;

  if (cacheFresh) {
    return {status: true, data: adminWalletCache};
  }

  const res = await getStakingAdminWalletApi();
  const rows = Array.isArray(res?.data)
    ? res.data
    : res?.data
      ? [res.data]
      : [];

  if (res?.status && rows.length) {
    adminWalletCache = rows;
    adminWalletCacheAt = Date.now();
  }

  return {...res, data: rows};
}

function isEvmAddress(address) {
  return /^0x[a-fA-F0-9]{40}$/.test(String(address || '').trim());
}

function isTronAddress(address) {
  return /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(String(address || '').trim());
}

function validateDepositWallet(adminWallet, tokenType) {
  const deposit = String(adminWallet?.walletAddress || '').trim();
  const type = String(tokenType || '').toUpperCase();

  if (!deposit) {
    return 'Staking deposit wallet is not configured.';
  }
  if (type === 'BEP20' || type === 'ERC20') {
    if (!isEvmAddress(deposit)) {
      return 'Staking deposit wallet is not a valid BSC/EVM address for this token. Ask backend to configure the correct admin wallet.';
    }
  }
  if (type === 'TRC20' && !isTronAddress(deposit)) {
    return 'Staking deposit wallet is not a valid Tron address for this token.';
  }
  return null;
}

export async function fetchStakingAdminWallet() {
  return fetchAllStakingAdminWallets();
}

/** Fetch admin wallet matching pool network (BEP20→BSC, ERC20→Ethereum, etc.). */
export async function fetchStakingAdminWalletForTokenType(poolOrTokenType) {
  const res = await fetchAllStakingAdminWallets();
  const picked = pickAdminWalletForPool(res?.data, poolOrTokenType);

  if (!picked) {
    return {
      status: false,
      data: null,
      apiMsg:
        res?.apiMsg ||
        'Admin staking wallet not configured for this token network.',
    };
  }

  return {...res, status: true, data: picked};
}

async function submitStakeWithVerificationRetry(body) {
  // Keep polling longer because backend may wait for min confirmations.
  const maxAttempts = 12;
  const delayMs = 3000;
  let lastRes = null;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (attempt > 0) {
      const retryAfterMs = Math.max(
        0,
        Number(lastRes?.retryAfterSec || 0) * 1000,
      );
      const waitMs =
        retryAfterMs > 0 ? Math.min(Math.max(retryAfterMs, delayMs), 120000) : delayMs;
      await sleep(waitMs);
    }
    lastRes = await submitStakeApi(body);
    if (lastRes?.status) {
      return lastRes;
    }
    if (!isRetryableStakeSubmitError(lastRes?.apiMsg)) {
      break;
    }
  }

  return lastRes;
}

export async function fetchApiStakes(walletAddress) {
  if (!walletAddress) {
    return {status: false, data: [], msg: 'Wallet address required'};
  }
  return getMyStakesApi(walletAddress);
}

/** Fetch stakes for every address in a wallet slot (EVM + Tron, etc.). */
export async function fetchApiStakesForWalletSlot(
  walletList,
  walletIndex,
  {forceRefresh = false} = {},
) {
  const addresses = getWalletSlotAddresses(walletList, walletIndex);
  if (!addresses.length) {
    return {status: false, data: []};
  }

  const cacheKey = getWalletSlotStakeKey(walletList, walletIndex);
  const cached = stakesBySlotCache.get(cacheKey);
  const cacheFresh =
    !forceRefresh &&
    cached &&
    Date.now() - cached.fetchedAt < STAKES_CACHE_MS;
  if (cacheFresh) {
    return {status: true, data: cached.data};
  }

  if (!forceRefresh && stakesBySlotInFlight.has(cacheKey)) {
    return stakesBySlotInFlight.get(cacheKey);
  }

  const task = (async () => {
    const merged = [];
    const seen = new Set();
    const perAddress = await Promise.all(
      addresses.map(address => getMyStakesApi(address)),
    );

    perAddress.forEach(res => {
    (res?.data || []).forEach(record => {
      const key = record?.recordId || record?.txHash;
      if (key && seen.has(key)) {
        return;
      }
      if (key) {
        seen.add(key);
      }
      merged.push(record);
    });
    });

    stakesBySlotCache.set(cacheKey, {
      data: merged,
      fetchedAt: Date.now(),
    });

    return {status: true, data: merged};
  })().finally(() => {
    stakesBySlotInFlight.delete(cacheKey);
  });

  stakesBySlotInFlight.set(cacheKey, task);
  return task;
}

function resolveAdminFundBalance(walletToken, fundList) {
  if (!fundList?.length) {
    return 0;
  }
  const [row] = applyAdminFundBalances([walletToken], fundList);
  return parseFloat(row?.accurateBal ?? row?.balance) || 0;
}

export async function fetchApiTokenBalance(walletToken, pool) {
  if (!walletToken) {
    return {status: false, balanceHuman: '0'};
  }
  try {
    const currencyDetails = buildPoolCurrencyDetails(walletToken, pool);
    const walletBal =
      parseFloat(walletToken?.accurateBal ?? walletToken?.balance) || 0;

    const fundPromise = fetchAdminFundList();
    const onChainPromise = getBalance(currencyDetails);
    const [fundList, onChainRes] = await Promise.all([
      fundPromise,
      onChainPromise,
    ]);

    const onChain =
      parseFloat(onChainRes?.accurateBal ?? onChainRes?.balance) || 0;
    const adminBal = resolveAdminFundBalance(walletToken, fundList);
    // Spendable stake balance must be user-owned on-chain amount only.
    // Admin dummy balances are for portfolio display and must not gate tx spending.
    const spendable = Math.max(onChain, walletBal);

    return {
      status: true,
      balanceHuman: String(spendable),
      // Optional debug visibility for UI/logging.
      adminFundBalance: String(adminBal || 0),
      currencyDetails,
    };
  } catch (e) {
    console.log('fetchApiTokenBalance', e);
    return {status: false, balanceHuman: '0'};
  }
}

/**
 * Backend flow: transfer tokens to admin wallet, then register via submit-stake.
 */
export async function executeApiStake({
  pool,
  plan,
  amount,
  selectedDuration,
  walletList,
  walletIndex,
  adminWallet,
}) {
  const walletToken = findWalletTokenForPool(
    walletList,
    walletIndex,
    pool,
  );
  if (!walletToken) {
    return {
      status: false,
      msg: 'Token not found in wallet. Enable it from Manage Assets first.',
    };
  }

  if (!adminWallet?.walletAddress) {
    return {status: false, msg: 'Staking deposit wallet is not configured.'};
  }

  const currencyPreview = buildPoolCurrencyDetails(walletToken, pool);
  const depositMismatch = validateDepositWallet(
    adminWallet,
    currencyPreview.tokenType,
  );
  if (depositMismatch) {
    return {status: false, msg: depositMismatch};
  }

  if (!plan?.planId) {
    return {status: false, msg: 'Select a staking plan.'};
  }

  const dur =
    plan?.durationYears === 0
      ? parseInt(selectedDuration, 10)
      : null;
  if (plan?.durationYears === 0 && ![5, 7, 10].includes(dur)) {
    return {
      status: false,
      msg: "Select a duration (5/7/10 years) for this plan.",
    };
  }

  const balanceRes = await fetchApiTokenBalance(walletToken, pool);
  const transferDecimals = Number(
    balanceRes?.currencyDetails?.decimal ??
      walletToken?.decimal ??
      walletToken?.decimals ??
      pool?.decimals ??
      18,
  );
  const decimals = Number.isFinite(transferDecimals) ? transferDecimals : 18;
  const numAmount = normalizeStakeAmountForApi(amount, decimals);
  if (!Number.isFinite(numAmount) || numAmount <= 0) {
    return {status: false, msg: 'Enter a valid amount.'};
  }
  const available = parseFloat(balanceRes.balanceHuman) || 0;
  const adminFundBalance = parseFloat(balanceRes.adminFundBalance) || 0;
  console.log('[ApiStakeTransferCheck]', {
    symbol: pool?.symbol || walletToken?.currencySymbol,
    amountInput: amount,
    normalizedAmount: numAmount,
    transferDecimals: decimals,
    spendableBalanceHuman: available,
    adminFundBalance,
  });
  if (numAmount > available) {
    if (adminFundBalance > 0 && available <= 0) {
      return {
        status: false,
        msg:
          'Admin fund is available for display, but this wallet has no spendable on-chain token balance for staking.',
      };
    }
    return {status: false, msg: 'Insufficient token balance.'};
  }

  const currencyDetails =
    balanceRes.currencyDetails || buildPoolCurrencyDetails(walletToken, pool);
  const transferParams = {
    toAddress: adminWallet.walletAddress,
    amount: String(numAmount),
    privKey: walletToken.privKey,
    fromAddress: walletToken.walletaddress,
    contractAddress: pool.contractAddress,
    decimal: decimals,
    fromDecimal: decimals,
    balance: walletToken.balance,
    walletAddress: walletToken.walletaddress,
    tokenType: currencyDetails.tokenType,
  };
  let amountRaw = '0';
  try {
    amountRaw = ethers.parseUnits(String(numAmount), decimals).toString();
  } catch (e) {
    amountRaw = '0';
  }

  const transferRes = await transferCrypto(transferParams, currencyDetails);
  if (!transferRes?.status || !transferRes?.hash) {
    return {
      status: false,
      msg: transferRes?.msg || 'Token transfer failed.',
    };
  }

  const submitRes = await submitStakeWithVerificationRetry({
    tx_hash: transferRes.hash,
    wallet_address: walletToken.walletaddress,
    amount: numAmount,
    amount_raw: amountRaw,
    amount_wei: amountRaw,
    token_decimals: decimals,
    decimals,
    token_symbol: pool?.symbol || walletToken?.currencySymbol,
    token_contract:
      pool?.contractAddress || walletToken?.contractAddress || '',
    network:
      pool?.networkLabel || pool?.evmType || currencyDetails?.network || '',
    plan_id: plan.planId,
    ...(plan?.durationYears === 0 ? {selected_duration: dur} : {}),
  });

  if (!submitRes.status) {
    return {
      status: false,
      msg: formatStakingVerifyError(
        submitRes.apiMsg ||
          'Transfer succeeded but staking registration failed. Contact support with your transaction hash.',
      ),
      hash: transferRes.hash,
      partial: true,
    };
  }

  clearApiStakesCache();

  return {
    status: true,
    hash: transferRes.hash,
    msg: submitRes.msg || 'Stake submitted successfully',
    data: submitRes.data,
    walletAddress: walletToken.walletaddress,
  };
}

/** Claim matured stake rewards via backend (marks record Completed). */
export async function claimApiStake({record, walletAddress}) {
  if (!record?.recordId) {
    return {status: false, msg: 'Invalid staking position.'};
  }
  if (!walletAddress) {
    return {status: false, msg: 'Wallet address required.'};
  }

  const res = await claimStakeApi({
    record_id: record.recordId,
    wallet_address: walletAddress,
  });

  if (!res.status) {
    return {
      status: false,
      msg: res.apiMsg || res.msg || 'Claim failed. Please try again.',
    };
  }

  clearApiStakesCache();

  return {
    status: true,
    msg: res.msg || 'Rewards claimed successfully',
    data: res.data,
  };
}
