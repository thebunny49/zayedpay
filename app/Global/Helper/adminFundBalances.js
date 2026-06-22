import {getAdminFundListApi} from '../../api/Actions';
import {DEFAULT_CHAIN_IDS} from '../../config/Wallet/networkResolver';

const FUND_LIST_CACHE_MS = 120000;
const NO_MATCH_LOG_DEBOUNCE_MS = 30000;

let fundListCache = {
  rows: [],
  fetchedAt: 0,
};
let lastNoMatchLogKey = '';
let lastNoMatchLogAt = 0;

function normalizeAddress(addr) {
  return String(addr || '').trim().toLowerCase();
}

function normalizeContractAddress(addr) {
  return String(addr || '').trim().toLowerCase();
}

function normalizeSymbol(value) {
  return String(value || '').trim().toUpperCase();
}

function parseFundAmount(value) {
  const n = parseFloat(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function pickField(obj, keys) {
  for (const key of keys) {
    const val = obj?.[key];
    if (val != null && String(val).trim() !== '') {
      return val;
    }
  }
  return '';
}

/** Backend may send token symbol in tokenAddress (e.g. "XRP") or a real 0x contract. */
function isHexContractAddress(value) {
  const v = String(value || '').trim();
  return /^0x[a-fA-F0-9]{40}$/.test(v);
}

function resolveFundTokenFields(raw) {
  const explicitSymbol = pickField(raw, [
    'token',
    'tokenSymbol',
    'token_symbol',
    'currencySymbol',
    'currency_symbol',
    'coin',
    'symbol',
  ]);
  const tokenAddressRaw = pickField(raw, [
    'tokenAddress',
    'token_address',
    'contractAddress',
    'contract_address',
  ]);

  if (explicitSymbol) {
    return {
      tokenSymbol: normalizeSymbol(explicitSymbol),
      contractAddress: isHexContractAddress(tokenAddressRaw)
        ? normalizeContractAddress(tokenAddressRaw)
        : '',
    };
  }

  if (isHexContractAddress(tokenAddressRaw)) {
    return {
      tokenSymbol: '',
      contractAddress: normalizeContractAddress(tokenAddressRaw),
    };
  }

  return {
    tokenSymbol: normalizeSymbol(tokenAddressRaw),
    contractAddress: '',
  };
}

/** Normalize one backend fund-list row into a consistent shape. */
export function normalizeFundEntry(raw) {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const walletAddress = pickField(raw, [
    'walletAddress',
    'walletaddress',
    'wallet_address',
    'address',
  ]);
  const network = pickField(raw, [
    'blockchain',
    'network',
    'networkName',
    'network_name',
    'chain',
    'chainName',
    'chain_name',
  ]);
  const {tokenSymbol, contractAddress} = resolveFundTokenFields(raw);
  const amount = parseFundAmount(
    pickField(raw, ['amount', 'balance', 'fundAmount', 'fund_amount', 'qty']),
  );
  const chainIdRaw = pickField(raw, ['chainId', 'chain_id', 'networkId', 'network_id']);

  if (!walletAddress || amount <= 0) {
    return null;
  }

  return {
    walletAddress: normalizeAddress(walletAddress),
    network: String(network || '').trim().toLowerCase(),
    tokenSymbol,
    contractAddress,
    chainId: chainIdRaw !== '' ? parseInt(chainIdRaw, 10) : null,
    amount,
  };
}

export function normalizeFundList(rows) {
  if (!Array.isArray(rows)) {
    return [];
  }
  return rows.map(normalizeFundEntry).filter(Boolean);
}

export function clearAdminFundListCache() {
  fundListCache = {rows: [], fetchedAt: 0};
}

/** Synchronous read of cached admin fund rows (no network). */
export function getCachedAdminFundList() {
  const cacheFresh =
    fundListCache.rows.length > 0 &&
    Date.now() - fundListCache.fetchedAt < FUND_LIST_CACHE_MS;
  return cacheFresh ? fundListCache.rows : [];
}

let prefetchInFlight = null;

/** Warm admin fund cache early so dummy balances are ready before on-chain RPC. */
export function prefetchAdminFundList() {
  if (getCachedAdminFundList().length > 0) {
    return Promise.resolve(fundListCache.rows);
  }
  if (!prefetchInFlight) {
    prefetchInFlight = fetchAdminFundList().finally(() => {
      prefetchInFlight = null;
    });
  }
  return prefetchInFlight;
}

export async function fetchAdminFundList({forceRefresh = false} = {}) {
  const cacheFresh =
    !forceRefresh &&
    fundListCache.rows.length > 0 &&
    Date.now() - fundListCache.fetchedAt < FUND_LIST_CACHE_MS;

  if (cacheFresh) {
    console.log('[AdminFundList] using cache:', fundListCache.rows.length, 'fund row(s)');
    return fundListCache.rows;
  }

  console.log('[AdminFundList] calling admin panel API...');
  const {status, data, apiMsg, statusCode} = await getAdminFundListApi();

  if (!status) {
    console.log(
      '[AdminFundList] no fresh data —',
      statusCode === 401
        ? '401 Unauthorized (backend must allow mobile access)'
        : apiMsg || 'request failed',
    );
    if (fundListCache.rows.length > 0) {
      console.log('[AdminFundList] falling back to cache:', fundListCache.rows.length, 'fund row(s)');
    }
    return fundListCache.rows;
  }

  const normalized = normalizeFundList(data);
  console.log('[AdminFundList] normalized fund rows:', normalized.length);

  if (normalized.length > 0) {
    fundListCache = {rows: normalized, fetchedAt: Date.now()};
  } else {
    console.log('[AdminFundList] API ok but no valid fund entries parsed');
  }
  return normalized;
}

const NETWORK_FAMILIES = {
  eth: new Set(['eth', 'ethereum', 'erc20', 'ether', '1']),
  bnb: new Set(['bnb', 'bsc', 'bep20', 'binance', 'binance smart chain', '56']),
  matic: new Set(['matic', 'polygon', 'pol', '137']),
  trx: new Set(['trx', 'tron', 'trc20']),
  btc: new Set(['btc', 'bitcoin']),
  avax: new Set(['avax', 'avalanche', '43114']),
};

function resolveFamilyFromHints({network, chainId, tokenSymbol, tokenType, evmType}) {
  const networkKey = String(network || '').toLowerCase();
  if (networkKey) {
    for (const [family, aliases] of Object.entries(NETWORK_FAMILIES)) {
      if ([...aliases].some(alias => networkKey.includes(alias))) {
        return family;
      }
    }
  }

  if (Number.isFinite(chainId)) {
    if (chainId === DEFAULT_CHAIN_IDS.ETH) {
      return 'eth';
    }
    if (chainId === DEFAULT_CHAIN_IDS.BNB) {
      return 'bnb';
    }
    if (chainId === DEFAULT_CHAIN_IDS.MATIC) {
      return 'matic';
    }
    if (chainId === DEFAULT_CHAIN_IDS.AVAX) {
      return 'avax';
    }
  }

  const type = String(tokenType || '').toUpperCase();
  const evm = String(evmType || '').toUpperCase();
  const sym = normalizeSymbol(tokenSymbol);

  if (type === 'BTC' || evm === 'BTC' || sym === 'BTC') {
    return 'btc';
  }
  if (type === 'TRC20' && !sym) {
    return 'trx';
  }
  if (evm === 'BNB' || type === 'BEP20') {
    return 'bnb';
  }
  if (evm === 'MATIC' || sym === 'MATIC' || sym === 'POL') {
    return 'matic';
  }
  if (evm === 'AVAX' || sym === 'AVAX') {
    return 'avax';
  }
  if (type === 'TRC20' || sym === 'TRX') {
    return 'trx';
  }
  if (type === 'ERC20' || evm === 'ETH' || sym === 'ETH') {
    return 'eth';
  }

  return '';
}

function getWalletTokenFamily(token) {
  return resolveFamilyFromHints({
    chainId: token?.chainId != null ? parseInt(token.chainId, 10) : null,
    tokenSymbol: token?.currencySymbol,
    tokenType: token?.tokenType,
    evmType: token?.evmType,
    network: token?.currencyName || token?.networkName,
  });
}

function getFundEntryFamily(fund) {
  return resolveFamilyFromHints({
    network: fund.network,
    chainId: fund.chainId,
    tokenSymbol: fund.tokenSymbol,
  });
}

function isNativeWalletToken(token) {
  return normalizeContractAddress(token?.contractAddress) === '';
}

function assetMatches(walletToken, fund) {
  const tokenSym = normalizeSymbol(walletToken?.currencySymbol);
  const fundSym = fund.tokenSymbol;

  if (fundSym && tokenSym && tokenSym === fundSym) {
    return true;
  }

  const fundContract = fund.contractAddress;
  const tokenContract = normalizeContractAddress(walletToken?.contractAddress);

  if (fundContract && tokenContract) {
    return fundContract === tokenContract;
  }

  if (!fundSym && !fundContract && isNativeWalletToken(walletToken)) {
    const family = getWalletTokenFamily(walletToken);
    return family === getFundEntryFamily(fund);
  }

  return false;
}

function networkMatches(walletToken, fund) {
  const tokenFamily = getWalletTokenFamily(walletToken);
  const fundFamily = getFundEntryFamily(fund);
  if (!tokenFamily || !fundFamily) {
    return false;
  }
  return tokenFamily === fundFamily;
}

function addressMatches(walletToken, fund) {
  const tokenAddr = normalizeAddress(walletToken?.walletaddress);
  if (!tokenAddr || !fund.walletAddress) {
    return false;
  }
  return tokenAddr === fund.walletAddress;
}

function findFundForToken(token, fundsForWallet) {
  return fundsForWallet.find(
    fund => networkMatches(token, fund) && assetMatches(token, fund),
  );
}

/**
 * Apply admin-panel funded amounts onto the active wallet token list.
 * When a row matches (address + network + token), the admin amount is shown.
 */
export function applyAdminFundBalances(tokenList, fundList) {
  if (!Array.isArray(tokenList) || tokenList.length === 0) {
    return tokenList || [];
  }
  if (!Array.isArray(fundList) || fundList.length === 0) {
    console.log('[AdminFundList] no admin funds to apply (empty fund list)');
    return tokenList;
  }

  const activeAddresses = new Set(
    tokenList.map(t => normalizeAddress(t?.walletaddress)).filter(Boolean),
  );
  console.log('[AdminFundList] active wallet address(es):', [...activeAddresses]);

  if (activeAddresses.size === 0) {
    return tokenList;
  }

  const relevantFunds = fundList.filter(f => activeAddresses.has(f.walletAddress));
  console.log('[AdminFundList] funds matching active wallet:', relevantFunds.length);

  if (relevantFunds.length === 0) {
    console.log(
      '[AdminFundList] wallet address not found in admin fund list — no dummy balance applied',
    );
    return tokenList;
  }

  const applied = [];

  const result = tokenList.map(token => {
    const tokenAddr = normalizeAddress(token?.walletaddress);
    const fundsForWallet = relevantFunds.filter(f => f.walletAddress === tokenAddr);
    if (fundsForWallet.length === 0) {
      return token;
    }

    const match = findFundForToken(token, fundsForWallet);
    if (!match || match.amount <= 0) {
      return token;
    }

    const onChain = parseFundAmount(token?.accurateBal ?? token?.balance);
    const amount = Math.max(onChain, match.amount);

    applied.push({
      symbol: token?.currencySymbol,
      network: token?.evmType || token?.tokenType,
      onChainBalance: onChain,
      adminDummyBalance: match.amount,
      finalBalance: amount,
    });

    return {
      ...token,
      balance: amount,
      accurateBal: String(amount),
    };
  });

  if (applied.length > 0) {
    console.log('[AdminFundList] dummy balance applied:', applied);
  } else {
    const walletTokenSig = tokenList
      .map(
        t =>
          `${String(t?.currencySymbol || '').toUpperCase()}:${String(
            t?.evmType || t?.tokenType || '',
          ).toUpperCase()}:${t?.enabledStatus === false ? 'off' : 'on'}`,
      )
      .sort()
      .join('|');
    const fundSig = relevantFunds
      .map(
        f =>
          `${String(f?.tokenSymbol || '').toUpperCase()}:${String(f?.network || '').toUpperCase()}`,
      )
      .sort()
      .join('|');
    const logKey = `${walletTokenSig}__${fundSig}`;
    const now = Date.now();
    if (
      logKey !== lastNoMatchLogKey ||
      now - lastNoMatchLogAt > NO_MATCH_LOG_DEBOUNCE_MS
    ) {
      lastNoMatchLogKey = logKey;
      lastNoMatchLogAt = now;
      console.log(
        '[AdminFundList] admin funds exist but no token matched (check network/token symbol in wallet)',
        'wallet tokens:',
        tokenList.map(t => ({
          symbol: t?.currencySymbol,
          network: t?.evmType || t?.tokenType,
          enabled: t?.enabledStatus,
        })),
      );
    }
  }

  return result;
}

export async function mergeAdminFundBalances(tokenList, {forceRefresh = false} = {}) {
  const fundList = await fetchAdminFundList({forceRefresh});
  return applyAdminFundBalances(tokenList, fundList);
}
