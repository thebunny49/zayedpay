import {ethers} from './QuickCryptoEthers';
import axios from 'axios';
import {WalletConstants} from '../config/Wallet/WalletConstants';
import isEmpty from '../Global/Helper/isEmpty';
import BEP20 from './ABI/BEP20.json';
import {BigNumber} from '@ethersproject/bignumber';
import {getBalance} from './getBalance';
import {getTransactionTrxType} from './TronActions';
import {convert} from '../Global/Helper/convert';
import {getCustomNetworks} from './NetworkStore';
import {
  findCustomNetworkForToken,
  isCustomNetworkEvmType,
  isCustomNetworkNative,
  isDefaultMainnetNative,
  resolveChainIdForToken,
  getNetworkLookupName,
  getChainExplorerConfig,
} from '../config/Wallet/networkResolver';

export const EVMTYPES = ['ERC20', 'BEP20'];

const evmProviderCache = new Map();

function buildProviderCacheKey(rpcUrl, chainId) {
  return `${String(rpcUrl || '').trim()}|${chainId != null ? String(chainId) : ''}`;
}

/** Static chainId avoids JsonRpcProvider network auto-detect (unreliable on RN). */
export function createEvmJsonRpcProvider(rpcUrl, chainId) {
  if (isEmpty(rpcUrl)) {
    return null;
  }
  const key = buildProviderCacheKey(rpcUrl, chainId);
  if (evmProviderCache.has(key)) {
    return evmProviderCache.get(key);
  }

  let provider;
  if (chainId != null && Number.isFinite(Number(chainId))) {
    provider = new ethers.JsonRpcProvider(
      rpcUrl,
      {chainId: Number(chainId), name: 'evm'},
      {staticNetwork: true},
    );
  } else {
    provider = new ethers.JsonRpcProvider(
      rpcUrl,
      undefined,
      {staticNetwork: true},
    );
  }

  evmProviderCache.set(key, provider);
  return provider;
}

export function resolveChainId(params, customNetworks = []) {
  return resolveChainIdForToken(
    {
      tokenType: params?.tokenType,
      evmType: params?.evmType,
      currencyName: getNetworkLookupName(params),
      networkName: params?.networkName,
      chainId: params?.chainId,
      isTestnet: params?.isTestnet,
    },
    customNetworks,
  );
}

export async function getEvmBasedDetails(params) {
  const {phrase, privateKey} = params;
  let address;
  let result;
  if (!isEmpty(privateKey)) {
    let resWithPrivKey = new ethers.Wallet(privateKey);
    address = resWithPrivKey?.address;
  } else {
    result = await ethers.Wallet.fromPhrase(phrase);
  }
  return {
    evmResult: result,
    evmAddress: address,
  };
}

export async function validateEvmAddress(address) {
  const isValidChecksum = ethers.isAddress(address);
  return isValidChecksum;
}

export async function getEvmRpcURls(params) {
  const {
    tokenType,
    evmType,
    currencyName,
    networkName,
    customNetworks: customNetworksOverride,
  } = params;

  const lookupName = networkName || currencyName;
  const customNetworks =
    customNetworksOverride ?? (await getCustomNetworks());

  const customConfig = findCustomNetworkForToken(
    {
      evmType,
      currencyName: lookupName,
      networkName: lookupName,
      tokenType,
    },
    customNetworks,
  );

  if (customConfig?.rpcUrl) {
    return {
      rpcUrl: customConfig.rpcUrl,
      curApiUrl: customConfig.curApiUrl || '',
      tokenApiUrl: customConfig.tokenApiUrl || '',
      explorerURL: customConfig.explorerURL || '',
      chainId: resolveChainIdForToken(
        {evmType: customConfig.evmType, chainId: customConfig.chainId},
        customNetworks,
      ),
      isTestnet: customConfig.isTestnet === true,
    };
  }

  if (isCustomNetworkEvmType(evmType)) {
    const chainId = resolveChainIdForToken(
      {evmType, tokenType, chainId: params?.chainId},
      customNetworks,
    );
    const chainConfig = getChainExplorerConfig(chainId) || {
      rpcUrl: '',
      curApiUrl: '',
      tokenApiUrl: '',
      explorerURL: '',
      chainId,
    };
    const customIsTestnet =
      customConfig?.isTestnet === true || params?.isTestnet === true;
    return {
      ...chainConfig,
      chainId,
      isTestnet: customIsTestnet,
    };
  }

  const resolvedChainId = resolveChainIdForToken(
    {
      tokenType,
      evmType,
      currencyName: lookupName,
      networkName: lookupName,
      chainId: params?.chainId,
    },
    customNetworks,
  );
  const chainConfig = getChainExplorerConfig(resolvedChainId);
  if (chainConfig) {
    return {
      ...chainConfig,
      isTestnet: params?.isTestnet === true,
    };
  }

  let rpcUrl;
  let curApiUrl;
  let tokenApiUrl;
  let explorerURL;
  let chainId;

  const evmKey = (evmType || '').toString().toUpperCase();
  const nameKey = (lookupName || '').toString().toLowerCase();

  const isPolygonLike =
    evmKey === 'MATIC' ||
    evmKey === 'POLYGON' ||
    nameKey.includes('polygon');
  const isAvaxLike =
    evmKey === 'AVAX' ||
    evmKey === 'AVAXC' ||
    nameKey.includes('avalanche');
  const isBscLike =
    tokenType === 'BEP20' ||
    evmKey === 'BNB' ||
    evmKey === 'BSC' ||
    nameKey.includes('bnb smart') ||
    nameKey.includes('smart chain');
  const isEthLike =
    evmKey === 'ETH' ||
    nameKey === 'ethereum' ||
    (tokenType === 'ERC20' && !isPolygonLike && !isAvaxLike && !isBscLike);

  if (isBscLike) {
    rpcUrl = WalletConstants.BNB_RPC;
    curApiUrl = WalletConstants.BSCSCAN_API;
    tokenApiUrl = WalletConstants.BSCSCAN_API_TOKEN;
    explorerURL = WalletConstants.BSC_EXPLORER;
    chainId = WalletConstants.BnbNetwork;
  } else if (isPolygonLike) {
    rpcUrl = WalletConstants.MATIC_RPC;
    curApiUrl = WalletConstants.MATIC_API;
    tokenApiUrl = WalletConstants.MATIC_API_TOKEN;
    explorerURL = WalletConstants.MATIC_EXPLORER;
    chainId = 137;
  } else if (isAvaxLike) {
    rpcUrl = WalletConstants.AVAX_RPC;
    curApiUrl = WalletConstants.AVAX_API;
    tokenApiUrl = WalletConstants.AVAX_API_TOKEN;
    explorerURL = WalletConstants.AVAX_EXPLORER;
    chainId = 43114;
  } else if (tokenType === 'ERC20' || isEthLike) {
    rpcUrl = WalletConstants.ETH_RPC;
    curApiUrl = WalletConstants.ETHERSCAN_API;
    tokenApiUrl = WalletConstants.ETHERSCAN_API_TOKEN;
    explorerURL = WalletConstants.ETH_EXPLORER;
    chainId = WalletConstants.ETHNetwork;
  }

  return {
    rpcUrl: rpcUrl || '',
    curApiUrl: curApiUrl || '',
    tokenApiUrl: tokenApiUrl || '',
    explorerURL: explorerURL || '',
    chainId: chainId ?? resolveChainIdForToken({tokenType, evmType}, customNetworks),
    isTestnet: false,
  };
}

export async function getMaxGasFee(params) {
  const {rpcUrl, chainId} = await getEvmRpcURls(params);

  const provider = createEvmJsonRpcProvider(rpcUrl, chainId);

  const wallet = new ethers.Wallet(params?.privKey, provider);

  try {
    const amount = parseFloat(params?.amount).toFixed(18);

    let balanceBN = Number(ethers.parseEther(amount))?.toString();

    const tx = {
      to: params?.toAddress,
      value: balanceBN,
    };

    let gasPrice;
    let gasLimit;
    try {
      gasPrice = await provider.send('eth_gasPrice', []);
      gasPrice = parseInt(gasPrice);
      gasPrice = ethers.formatUnits(gasPrice, 'gwei');
      gasPrice = ethers.parseUnits(gasPrice?.toString(), 'gwei');
      gasPrice = Number(gasPrice);
      console.log('gasPrice value', gasPrice);
    } catch (e) {
      console.log('e gasprice', e);
    }
    try {
      gasLimit = await wallet?.estimateGas(tx);
      gasLimit = Number(gasLimit);
      console.log('gasLimit value', gasLimit);
    } catch (e) {
      console.log('e gasLimit', e?.Error);
    }

    return {
      gasLimit: gasLimit,
      gasPrice: gasPrice,
      status: true,
    };
  } catch (e) {
    console.log('Error estimating gas limit:', e);
    return {
      status: false,
      msg: e?.toString(),
    };
  }
}

export async function transferEvmCrypto(params, currencyDetails) {
  const {
    toAddress,
    amount,
    privKey,
    fromAddress,
    contractAddress,
    decimal,
    balance,
    walletAddress,
    fromDecimal,
  } = params;

  try {
    let tokenContract;
    const networkName = getNetworkLookupName(currencyDetails || params);
    const {rpcUrl, explorerURL, chainId} = await getEvmRpcURls({
      ...currencyDetails,
      ...params,
      currencyName: networkName,
      networkName,
    });
    const provider = createEvmJsonRpcProvider(rpcUrl, chainId);

    const wallet = new ethers.Wallet(privKey, provider);

    tokenContract = !isEmpty(contractAddress)
      ? new ethers.Contract(contractAddress, BEP20, wallet)
      : '';

    let param = {
      provider: provider,
      wallet: wallet,
      toAddress: toAddress,
      amount: amount,
      privKey: privKey,
      fromAddress: fromAddress,
      contractAddress: contractAddress,
      tokenContract: tokenContract,
      decimal: decimal,
      balance: balance,
      walletAddress: walletAddress,
      fromDecimal: fromDecimal,
    };

    const {status, hash, msg} = !isEmpty(contractAddress)
      ? await ethTokenTransfer(param, currencyDetails)
      : await ethTransfer(param, currencyDetails);

    if (status) {
      return {
        hash: hash,
        status: status,
        explorerURL: explorerURL,
        msg: 'Transferred Successfully',
      };
    } else {
      return {
        hash: '',
        status: status,
        explorerURL: '',
        msg: msg,
      };
    }
  } catch (e) {
    console.log('transferEvmCrypto123 e', e);
    return {
      hash: '',
      status: false,
      explorerURL: '',
      msg: e?.toString(),
    };
  }
}

export async function getGasFees(
  provider,
  wallet,
  toAddress,
  amount,
  fromAddress,
  currencyDetails,
  walletAddress,
  fromDecimal,
) {
  try {
    amount = parseFloat(amount).toFixed(fromDecimal);
    const {accurateBal} = await getBalance(currencyDetails);

    let balanceBN = Number(ethers.parseEther(amount))?.toString();
    if (
      parseFloat(amount) >=
      parseFloat(accurateBal?.toString().match(/^-?\d+(?:\.\d{0,8})?/)[0])
    ) {
      console.log('max balance logic called');
      balanceBN = Number(
        ethers.parseEther(accurateBal?.toString()),
      )?.toString();
    }

    if (isEmpty(currencyDetails?.contractAddress)) {
      var tx = {
        to: toAddress,
        value: balanceBN,
      };
    } else {
      var tx = {
        to: toAddress,
        value: 0,
      };
    }

    let gasPrice;
    let gasLimit;
    let nonce;
    try {
      gasPrice = await provider.send('eth_gasPrice', []);
      gasPrice = parseInt(gasPrice);
      gasPrice = ethers.formatUnits(gasPrice, 'gwei');
      gasPrice = ethers.parseUnits(gasPrice?.toString(), 'gwei');
      gasPrice = Number(gasPrice);
      console.log('gasPrice value', gasPrice);
    } catch (e) {
      console.log('e gasprice', e);
    }
    try {
      gasLimit = await wallet.estimateGas(tx);
      gasLimit = Number(gasLimit) + 30000;
      console.log('gasLimit valuevvvv', gasLimit);
    } catch (e) {
      console.log('e gasLimit', e);
    }

    try {
      nonce = await provider.getTransactionCount(walletAddress, 'pending');
      console.log('nonce value', nonce);
    } catch (e) {
      console.log('e nonce', e);
    }

    return {
      gasLimit: gasLimit,
      gasPrice: gasPrice,
      nonce: nonce,
      status: true,
    };
  } catch (e) {
    console.log('Error estimating gas limit:', e);
    return {
      status: false,
      msg: e?.toString(),
    };
  }
}

export async function ethTransfer(params, currencyDetails) {
  let {
    provider,
    wallet,
    toAddress,
    amount,
    fromAddress,
    balance,
    walletAddress,
    decimal,
  } = params;
  let amount1 = parseFloat(amount).toFixed(decimal);

  const {gasLimit, gasPrice, nonce, status, msg} = await getGasFees(
    provider,
    wallet,
    toAddress,
    amount1,
    fromAddress,
    currencyDetails,
    walletAddress,
  );

  if (status) {
    // Convert balance to BigNumber to handle large numbers

    let balanceBN = BigNumber.from(
      Number(ethers.parseEther(amount1))?.toString(),
    );
    const gasPriceBN = BigNumber.from(gasPrice);
    const gasLimitBN = BigNumber.from(gasLimit);
    const gasCostBN = gasPriceBN.mul(gasLimitBN);
    let amountToSend = balanceBN;
    console.log(gasCostBN, 'gasCostBN');
    const {accurateBal} = await getBalance(currencyDetails);

    if (
      parseFloat(amount1) >=
      parseFloat(accurateBal?.toString().match(/^-?\d+(?:\.\d{0,8})?/)[0])
    ) {
      balanceBN = BigNumber.from(
        Number(ethers.parseEther(accurateBal?.toString()))?.toString(),
      );
      amountToSend = balanceBN.sub(gasCostBN);
    }

    const tx = {
      to: toAddress,
      value: amountToSend?.toString(),
      gasLimit: gasLimit,
      gasPrice: gasPrice,
      nonce: nonce,
    };

    try {
      if (amountToSend > 0) {
        const res = await wallet.sendTransaction(tx);
        console.log('ETH Transaction Hash:', res?.hash);
        return {
          hash: res?.hash,
          status: true,
        };
      } else {
        return {
          hash: '',
          status: false,
          msg: 'Insufficient funds for gas price.',
        };
      }
    } catch (e) {
      console.log('ethTransfer e', e);
      let emsg = e?.toString();
      var pos = emsg.search('insufficient');
      var errMsg = pos >= 0 ? 'Insufficient gas fee' : 'Please tra gain later';
      return {
        hash: '',
        status: false,
        msg: errMsg,
      };
    }
  } else {
    return {
      hash: '',
      status: false,
      msg: msg?.toString(),
    };
  }
}

export async function ethTokenTransfer(params, currencyDetails) {
  let {
    provider,
    wallet,
    toAddress,
    amount,
    fromAddress,
    decimal,
    tokenContract,
    balance,
    walletAddress,
    fromDecimal,
  } = params;
  const recipientInput = String(toAddress ?? '').trim();
  let recipientAddress = '';
  try {
    // Some backend/admin addresses are mixed-case but not checksummed.
    // Normalize to a valid EIP-55 address before ethers v6 transfer call.
    recipientAddress = ethers.getAddress(recipientInput.toLowerCase());
  } catch (addrErr) {
    return {
      hash: '',
      status: false,
      msg: 'Invalid recipient wallet address.',
    };
  }

  let {gasLimit, gasPrice, nonce, status, msg} = await getGasFees(
    provider,
    wallet,
    recipientAddress,
    amount,
    fromAddress,
    currencyDetails,
    walletAddress,
    fromDecimal,
  );

  const normalizedAmount = String(amount ?? '').trim();
  if (status) {
    let amountToSend = '0';
    try {
      amountToSend = ethers.parseUnits(normalizedAmount || '0', fromDecimal).toString();
    } catch (parseErr) {
      return {
        hash: '',
        status: false,
        msg: 'Invalid token amount.',
      };
    }
    const tx = {
      to: recipientAddress,
      value: amountToSend?.toString(),
      gasPrice: gasPrice,
      nonce: nonce,
    };
    const gasPriceWei = BigInt(Math.max(Number(gasPrice) || 0, 0));
    const gasLimitUnits = BigInt(Math.max(Number(gasLimit) || 0, 0));
    const requiredGasWei = gasPriceWei * gasLimitUnits;
    if (requiredGasWei > 0n) {
      const nativeBalWei = BigInt((await provider.getBalance(fromAddress)).toString());
      if (nativeBalWei < requiredGasWei) {
        return {
          hash: '',
          status: false,
          msg: 'Insufficient gas fee',
        };
      }
    }

    const {accurateBal, balanceOf} = await getBalance(currencyDetails);
    const amountToSendBn = BigInt(amountToSend || '0');
    const balanceOfBn = BigInt(balanceOf || '0');
    console.log('[ethTokenTransfer][balance-check]', {
      symbol: currencyDetails?.currencySymbol,
      fromAddress,
      requestedAmount: normalizedAmount,
      fromDecimal,
      amountToSendWei: amountToSend,
      balanceOfWei: String(balanceOf || '0'),
      balanceHuman: accurateBal,
    });
    if (amountToSendBn === balanceOfBn) {
      amountToSend = String(balanceOf || '0');
    } else if (amountToSendBn > balanceOfBn) {
      return {
        hash: '',
        status: false,
        msg: 'Insufficient token balance',
      };
    }

    try {
      if (BigInt(amountToSend || '0') > 0n) {
        const res = await tokenContract.transfer(tx?.to, tx.value);
        console.log('ETH Transaction Hash:', res?.hash);
        return {
          hash: res?.hash,
          status: true,
        };
      } else {
        return {
          hash: '',
          status: false,
          msg: 'Insufficient funds for gas price.',
        };
      }
    } catch (e) {
      console.log('ethTokenTransfer e', e);
      let emsg = e?.toString();
      const lc = String(emsg || '').toLowerCase();
      const hasInsufficientGas = lc.includes('insufficient');
      const hasExceedsBalance =
        lc.includes('exceeds balance') ||
        lc.includes('transfer amount exceeds balance');
      const hasIntrinsicCost =
        lc.includes('intrinsic transaction cost') ||
        lc.includes('gas * price + value');
      var errMsg = hasExceedsBalance
        ? 'Insufficient token balance'
        : hasInsufficientGas || hasIntrinsicCost
        ? 'Insufficient gas fee'
        : 'Please try again later';
      return {
        hash: '',
        status: false,
        msg: errMsg,
      };
    }
  } else {
    return {
      hash: '',
      status: false,
      msg: msg?.toString(),
    };
  }
}

function getTxsApiKeys(isEvmType) {
  switch (isEvmType) {
    case 'ETH':
      return WalletConstants.etherscankey || '';
    case 'BNB':
      return WalletConstants.bscscankey || '';
    case 'MATIC':
    case 'POLYGON':
      return WalletConstants.etherscankey || WalletConstants.bscscankey || '';
    default:
      // Etherscan V2 supports multiple chains via chainid.
      return WalletConstants.etherscankey || WalletConstants.bscscankey || '';
  }
}

function buildEtherscanV2Url({
  action,
  chainId,
  address,
  contractAddress,
  apiKey,
  txLimit,
}) {
  if (isEmpty(chainId) || isEmpty(address)) {
    return '';
  }
  const query = [
    `chainid=${encodeURIComponent(chainId)}`,
    'module=account',
    `action=${action}`,
    `address=${encodeURIComponent(address)}`,
    'sort=desc',
  ];
  if (!isEmpty(contractAddress)) {
    query.push(`contractaddress=${encodeURIComponent(contractAddress)}`);
  }
  const limit = parseInt(txLimit, 10);
  if (Number.isFinite(limit) && limit > 0) {
    query.push('page=1');
    query.push(`offset=${limit}`);
  }
  if (!isEmpty(apiKey)) {
    query.push(`apikey=${encodeURIComponent(apiKey)}`);
  }
  return `${WalletConstants.ETHERSCAN_V2_API}?${query.join('&')}`;
}

function capExplorerRows(rows, txLimit) {
  const limit = parseInt(txLimit, 10);
  if (!Array.isArray(rows) || !Number.isFinite(limit) || limit <= 0) {
    return rows || [];
  }
  return rows.slice(0, limit);
}

function normalizeExplorerTxPayload(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (Array.isArray(payload?.result)) {
    return payload.result;
  }
  if (Array.isArray(payload?.data?.transactions)) {
    return payload.data.transactions;
  }
  if (Array.isArray(payload?.transactions)) {
    return payload.transactions;
  }
  if (Array.isArray(payload?.txs)) {
    return payload.txs;
  }
  return [];
}

async function fetchExplorerRowsWithFallback({
  chainId,
  address,
  contractAddress,
  evmType,
  curApiUrl,
  tokenApiUrl,
  actionOverride,
  txLimit,
}) {
  const parsedChainId = parseInt(chainId, 10);
  const canUseV2 = Number.isFinite(parsedChainId) && parsedChainId > 0;
  const action = actionOverride || (isEmpty(contractAddress) ? 'txlist' : 'tokentx');
  const apiCandidates = [
    WalletConstants.etherscankey || '',
    getTxsApiKeys(evmType),
    '',
  ].filter((v, idx, arr) => arr.indexOf(v) === idx);

  if (canUseV2) {
    for (let i = 0; i < apiCandidates.length; i++) {
      const key = apiCandidates[i];
      const url = buildEtherscanV2Url({
        action,
        chainId: parsedChainId,
        address,
        contractAddress,
        apiKey: key,
        txLimit,
      });
      if (isEmpty(url)) {
        continue;
      }
      try {
        const res = await axios.get(url);
        const rows = capExplorerRows(
          normalizeExplorerTxPayload(res?.data),
          txLimit,
        );
        if (Array.isArray(rows) && rows.length > 0) {
          return rows;
        }
      } catch (e) {}
    }
  }

  // Last fallback for custom networks or legacy explorer URLs.
  const legacyBase = isEmpty(contractAddress)
    ? curApiUrl + `${address}`
    : tokenApiUrl + `${contractAddress}&address=${address}`;
  if (!isEmpty(legacyBase)) {
    const legacyCandidates = [legacyBase];
    // Some legacy explorer endpoints still need query api key.
    apiCandidates.forEach(key => {
      if (!isEmpty(key)) {
        legacyCandidates.push(`${legacyBase}&apikey=${encodeURIComponent(key)}`);
      }
    });
    for (let i = 0; i < legacyCandidates.length; i++) {
      try {
        const res = await axios.get(legacyCandidates[i]);
        const rows = capExplorerRows(
          normalizeExplorerTxPayload(res?.data),
          txLimit,
        );
        if (Array.isArray(rows)) {
          return rows;
        }
      } catch (e) {}
    }
  }

  return [];
}

function filterTxRowsForToken(rows, contractAddress) {
  if (isEmpty(contractAddress)) {
    return rows || [];
  }
  const want = safeLower(contractAddress);
  return (rows || []).filter(row => safeLower(row?.contractAddress) === want);
}

function shouldMergeAllTokenTransfers(params, networkName) {
  if (!isEmpty(params?.contractAddress)) {
    return false;
  }
  const lookup = {
    tokenType: params?.tokenType,
    evmType: params?.evmType,
    currencyName: networkName,
    networkName,
    contractAddress: '',
    chainId: params?.chainId,
  };
  return isDefaultMainnetNative(lookup) || isCustomNetworkNative(lookup);
}

function mergeTxRows(primary = [], secondary = []) {
  const merged = [...(primary || []), ...(secondary || [])];
  const seen = new Set();
  return merged.filter(item => {
    const key = [
      item?.hash || item?.transactionHash || '',
      item?.timeStamp || item?.timestamp || '',
      item?.contractAddress || '',
      item?.value || '',
    ].join('|');
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function parseDecimal(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function safeLower(value) {
  return String(value || '').toLowerCase();
}

function toTimestampSeconds(input) {
  const raw = String(input || '').trim();
  if (!raw) {
    return 0;
  }
  // ISO timestamps from BSCTrace metadata.
  if (raw.includes('T')) {
    const ms = Date.parse(raw);
    if (Number.isFinite(ms) && ms > 0) {
      return Math.floor(ms / 1000);
    }
  }
  const asNumber = Number(raw);
  if (Number.isFinite(asNumber) && asNumber > 0) {
    return raw.length > 10 ? Math.floor(asNumber / 1000) : Math.floor(asNumber);
  }
  return 0;
}

function decodeTransferValue(transfer) {
  const rawValue =
    transfer?.value ??
    transfer?.rawContract?.value ??
    transfer?.rawContract?.rawValue ??
    0;
  const decimals = parseDecimal(
    transfer?.rawContract?.decimal ??
      transfer?.rawContract?.decimals ??
      transfer?.tokenDecimal,
    18,
  );

  try {
    const rawText = String(rawValue || '0');
    if (rawText.startsWith('0x')) {
      const units = ethers.formatUnits(rawText, decimals);
      return parseFloat(units);
    }
    const num = Number(rawText);
    if (!Number.isFinite(num)) {
      return 0;
    }
    return decimals > 0 ? num / 10 ** decimals : num;
  } catch (e) {
    return parseDecimal(rawValue, 0);
  }
}

function normalizeBscTraceTransfers(rows = [], address, explorerURL, contractAddress) {
  const owner = safeLower(address);
  const filterContract = safeLower(contractAddress);
  const output = [];

  rows.forEach(item => {
    const hash = item?.hash || item?.transactionHash || item?.txHash || '';
    if (isEmpty(hash)) {
      return;
    }
    const from = safeLower(item?.from || item?.fromAddress || item?.src || '');
    const to = safeLower(item?.to || item?.toAddress || item?.dst || '');
    const tokenContract = safeLower(
      item?.rawContract?.address || item?.contractAddress || item?.tokenAddress || '',
    );

    if (!isEmpty(filterContract) && tokenContract !== filterContract) {
      return;
    }

    let procesType = 'Other Transactions';
    if (from === owner) {
      procesType = 'Send';
    } else if (to === owner) {
      procesType = 'Receive';
    }

    output.push({
      ...item,
      hash,
      from,
      to,
      contractAddress: tokenContract,
      tokenSymbol:
        item?.tokenSymbol ||
        item?.asset ||
        item?.symbol ||
        item?.rawContract?.symbol ||
        '',
      value: decodeTransferValue(item),
      timeStamp: toTimestampSeconds(
        item?.metadata?.blockTimestamp ||
          item?.blockTimeStamp ||
          item?.timestamp ||
          item?.timeStamp,
      ),
      explorerURL,
      procesType,
    });
  });

  return output;
}

async function fetchBscTraceHistory({
  address,
  contractAddress,
  explorerURL,
  apiKey,
}) {
  if (isEmpty(apiKey) || isEmpty(address)) {
    return [];
  }
  const endpoint = `${WalletConstants.BSCTRACE_RPC}/${apiKey}`;
  const categories = ['external', 'internal', '20', '721', '1155'];

  const buildPayload = (fromAddress, toAddress, pageToken = '') => {
    const query = {
      category: categories,
      withMetadata: true,
      excludeZeroValue: false,
      pageSize: 50,
      pageToken,
      order: 'desc',
    };
    if (!isEmpty(fromAddress)) {
      query.fromAddress = fromAddress;
    }
    if (!isEmpty(toAddress)) {
      query.toAddress = toAddress;
    }
    return {
      jsonrpc: '2.0',
      id: 1,
      method: 'nr_getAssetTransfers',
      params: [query],
    };
  };

  const fetchDirectionPages = async (fromAddress, toAddress) => {
    const rows = [];
    let pageToken = '';
    const maxPages = 4;
    for (let page = 0; page < maxPages; page++) {
      try {
        const res = await axios.post(
          endpoint,
          buildPayload(fromAddress, toAddress, pageToken),
        );
        const result = res?.data?.result || {};
        const chunk = Array.isArray(result?.transfers)
          ? result.transfers
          : Array.isArray(result?.items)
          ? result.items
          : [];
        if (chunk.length === 0) {
          break;
        }
        rows.push(...chunk);
        const next = result?.pageKey || result?.pageToken || '';
        if (isEmpty(next) || next === pageToken) {
          break;
        }
        pageToken = next;
      } catch (e) {
        break;
      }
    }
    return rows;
  };

  const [fromRows, toRows] = await Promise.all([
    fetchDirectionPages(address, undefined),
    fetchDirectionPages(undefined, address),
  ]);
  const rawRows = [...fromRows, ...toRows];

  const normalized = normalizeBscTraceTransfers(
    rawRows,
    address,
    explorerURL || WalletConstants.BSC_EXPLORER,
    contractAddress,
  );
  return mergeTxRows(normalized, []);
}
export async function getWalletTransactions(params) {
  const {address, tokenType, contractAddress, currencyName, evmType, decimal} =
    params;
  const txLimit = parseInt(params?.txLimit, 10);
  const networkName =
    params?.networkName || params?.networkCurrencyName || currencyName;
  const rpcParams = {
    ...params,
    currencyName: networkName,
    networkName,
  };
  const isEvm = EVMTYPES.includes(tokenType);
  //evm based history
  if (isEvm) {
    try {
      const {curApiUrl, tokenApiUrl, chainId, isTestnet} = await getEvmRpcURls(
        rpcParams,
      );
      let data = await fetchExplorerRowsWithFallback({
        chainId: isTestnet ? null : chainId,
        address,
        contractAddress,
        evmType,
        curApiUrl,
        tokenApiUrl,
        txLimit: Number.isFinite(txLimit) && txLimit > 0 ? txLimit : undefined,
      });
      // Only default mainnet natives (ETH/BNB/MATIC) merge all token transfers.
      if (shouldMergeAllTokenTransfers(params, networkName)) {
        const tokenTransfers = await fetchExplorerRowsWithFallback({
          chainId: isTestnet ? null : chainId,
          address,
          contractAddress: '',
          evmType,
          curApiUrl,
          tokenApiUrl,
          actionOverride: 'tokentx',
          txLimit: Number.isFinite(txLimit) && txLimit > 0 ? txLimit : undefined,
        });
        data = mergeTxRows(data, tokenTransfers);
      }
      data = filterTxRowsForToken(data, contractAddress);
      // BNB chain fallback when Etherscan/BscScan access is blocked on free plans.
      if (data.length === 0 && String(evmType || '').toUpperCase() === 'BNB') {
        const bscTraceApiKey =
          WalletConstants.noderealKey ||
          WalletConstants.bscscankey ||
          WalletConstants.etherscankey ||
          '';
        const bscTraceRows = await fetchBscTraceHistory({
          address,
          contractAddress,
          explorerURL: WalletConstants.BSC_EXPLORER,
          apiKey: bscTraceApiKey,
        });
        if (Array.isArray(bscTraceRows) && bscTraceRows.length > 0) {
          return {
            result: bscTraceRows,
            status: true,
          };
        }
      }

      const {result, status} = await getTransactionType(
        data,
        tokenType,
        address,
        networkName,
        evmType,
        decimal,
        contractAddress,
      );

      return {
        result: result,
        status: status,
      };
    } catch (e) {
      console.log('e getWalletTransactions ERC20', e);
      return {
        result: [],
        status: false,
      };
    }
  }
  //tron history
  if (tokenType == 'TRC20') {
    try {
      const url = isEmpty(contractAddress)
        ? WalletConstants.TRXSCAN_API + `${address}/transactions`
        : WalletConstants.TRXSCAN_API +
          `${address}/transactions/trc20?limit=20&contract_address=${contractAddress}`;

      const res = await axios.get(url);

      let data = res?.data?.data?.reverse();

      const {result, status} = await getTransactionTrxType(
        data,
        tokenType,
        address,
        contractAddress,
      );

      return {
        result: result,
        status: status,
      };
    } catch (e) {
      console.log('e getWalletTransactions TRC20', e);
      return {
        result: [],
        status: false,
      };
    }
  }
}

export const getTransactionType = async (
  data,
  tokenType,
  address,
  currencyName,
  evmType,
  decimal,
  contractAddress,
) => {
  let rpcLookup = {
    tokenType: tokenType,
    currencyName: currencyName,
    networkName: currencyName,
    evmType: evmType,
  };
  const {rpcUrl, explorerURL} = await getEvmRpcURls(rpcLookup);
  console.log(explorerURL, 'explorerURL+++');

  try {
    for (let i = 0; i < data.length; i++) {
      console.log(
        data[i].value,
        ' data[i].value+++ßßß',
        typeof data[i].value,
        'which type format',
      );
      data[i].explorerURL = explorerURL;

      const rowContract = String(data[i]?.contractAddress || '').trim();
      const rowTokenDecimals = parseInt(
        data[i]?.tokenDecimal ?? data[i]?.decimals ?? 18,
        10,
      );
      const isTokenTxRow =
        !isEmpty(rowContract) || !isEmpty(data[i]?.tokenSymbol);

      if (!isEmpty(contractAddress)) {
        data[i].value = data[i].value / 10 ** decimal;
      } else if (isTokenTxRow) {
        const dec = Number.isFinite(rowTokenDecimals) ? rowTokenDecimals : 18;
        const raw = data[i]?.value;
        if (raw != null && String(raw).startsWith('0x')) {
          data[i].value = parseFloat(ethers.formatUnits(raw, dec));
        } else {
          data[i].value = Number(raw) / 10 ** dec;
        }
      } else if (data[i] && data[i].value && parseFloat(data[i].value) > 0) {
        data[i].value = ethers.formatEther(data[i].value);
      } else {
        data[i].value = 0;
      }

      if (data[i]?.from?.toLowerCase() === address?.toLowerCase()) {
        data[i].procesType = 'Send';
      } else if (data[i]?.to?.toLowerCase() === address?.toLowerCase()) {
        data[i].procesType = 'Receive';
      } else {
        data[i].procesType = 'Other Transactions';
      }
    }

    return {
      result: !isEmpty(data) && data, //data?.reverse()
      status: true,
    };
  } catch (e) {
    console.log('e getTransaction evm', e);
    return {
      result: [],
      status: false,
    };
  }
};

export const getEvmTokenInfoByContract = async params => {
  const {contractAddress} = params;
  const {rpcUrl, chainId} = await getEvmRpcURls(params);
  try {
    const provider = createEvmJsonRpcProvider(rpcUrl, chainId);
    if (!provider) {
      return {
        status: false,
        msg: 'Network RPC is not configured for this chain.',
      };
    }
    const byteCode = await provider.getCode(contractAddress);
    if (isEmpty(byteCode) || byteCode === '0x') {
      return {
        status: false,
        msg: 'Invalid Contract Address. Check your network type.',
      };
    }

    const contract = new ethers.Contract(contractAddress, BEP20, provider);
    const readWithFallback = async (readers, defaultValue = '') => {
      for (const reader of readers) {
        try {
          const value = await reader();
          if (!isEmpty(value) || value === 0) {
            return value;
          }
        } catch (err) {}
      }
      return defaultValue;
    };

    const decodeBytes32 = value => {
      try {
        return ethers.decodeBytes32String(value);
      } catch (e) {
        return value;
      }
    };

    const name = await readWithFallback(
      [
        async () => await contract.name(),
        async () => await contract._name(),
        async () => {
          const altContract = new ethers.Contract(
            contractAddress,
            ['function name() view returns (bytes32)'],
            provider,
          );
          return decodeBytes32(await altContract.name());
        },
      ],
      '',
    );
    const symbol = await readWithFallback(
      [
        async () => await contract.symbol(),
        async () => await contract._symbol(),
        async () => {
          const altContract = new ethers.Contract(
            contractAddress,
            ['function symbol() view returns (bytes32)'],
            provider,
          );
          return decodeBytes32(await altContract.symbol());
        },
      ],
      '',
    );
    const decimals = await readWithFallback(
      [async () => await contract.decimals(), async () => await contract._decimals()],
      '',
    );

    if (isEmpty(name) || isEmpty(symbol) || isEmpty(decimals)) {
      return {
        status: false,
        msg: 'Unable to read token metadata from this contract on selected network.',
      };
    }

    return {
      tokenName: name,
      decimal: parseInt(decimals),
      tokenSymbol: symbol,
      status: true,
    };
  } catch (e) {
    console.log('getEvmTokenInfoByContract e', e);
    return {
      status: false,
      msg: 'Invalid Contract Address. Check your network type.',
    };
  }
};
