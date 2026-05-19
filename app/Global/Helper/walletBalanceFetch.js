import isEmpty from './isEmpty';
import {updateCurrencyData} from '../../api/Actions';
import {
  getBalance,
  getBalanceMultiCall,
} from '../../BlockChainActions/getBalance';
import {WalletConstants} from '../../config/Wallet/WalletConstants';

const FIAT_CACHE_TTL_MS = 60000;

let fiatPriceCache = {
  fiatSymbol: '',
  tokenKey: '',
  entries: {},
  fetchedAt: 0,
};

function fiatEntryKey(item) {
  return `${item?.capId || ''}|${item?.contractAddress || ''}|${item?.currencySymbol || ''}`;
}

function buildWalletTokenKey(fiatSymbol, walletArr) {
  return `${fiatSymbol}|${(walletArr || [])
    .map(item => `${item?.capId || ''}:${item?.contractAddress || ''}:${item?.currencySymbol || ''}`)
    .join(';')}`;
}

function isFiatCacheValid(fiatSymbol, walletArr) {
  const tokenKey = buildWalletTokenKey(fiatSymbol, walletArr);
  return (
    fiatPriceCache.fiatSymbol === fiatSymbol &&
    fiatPriceCache.tokenKey === tokenKey &&
    Date.now() - fiatPriceCache.fetchedAt < FIAT_CACHE_TTL_MS
  );
}

function applyFiatCacheToData(data, fiatSymbol, walletArr) {
  if (!isFiatCacheValid(fiatSymbol, walletArr)) {
    return false;
  }
  data.forEach(item => {
    const cached = fiatPriceCache.entries[fiatEntryKey(item)];
    if (cached) {
      if (cached.fiatVal != null) {
        item.fiatVal = cached.fiatVal;
      }
      if (cached.imgUrl != null && cached.imgUrl !== '') {
        item.imgUrl = cached.imgUrl;
      }
    }
  });
  return true;
}

function storeFiatCache(fiatSymbol, walletArr, data) {
  const entries = {};
  data.forEach(item => {
    entries[fiatEntryKey(item)] = {
      fiatVal: item?.fiatVal ?? 0,
      imgUrl: item?.imgUrl ?? '',
    };
  });
  fiatPriceCache = {
    fiatSymbol,
    tokenKey: buildWalletTokenKey(fiatSymbol, walletArr),
    entries,
    fetchedAt: Date.now(),
  };
}

export function clearFiatPriceCache() {
  fiatPriceCache = {
    fiatSymbol: '',
    tokenKey: '',
    entries: {},
    fetchedAt: 0,
  };
}

/** Stable id list for enabled tokens — avoids refetch when walletDetails reference changes. */
export function getWalletTokensFingerprint(walletDetails, walletIndex) {
  const tokens = walletDetails?.[walletIndex];
  if (!Array.isArray(tokens)) {
    return '';
  }
  return tokens
    .filter(t => t?.enabledStatus === true)
    .map(t => String(t?._id ?? ''))
    .sort()
    .join(',');
}

export function getEnabledWalletTokens(walletDetails, walletIndex) {
  const list = [];
  const walletRow = walletDetails?.[walletIndex];
  if (!Array.isArray(walletRow)) {
    return list;
  }
  walletRow.forEach(paramData => {
    if (
      paramData?.tokenType === 'ERC20' ||
      paramData?.tokenType === 'BEP20'
    ) {
      global.walletAddressForConnectWallet = paramData?.walletaddress;
      global.privatKeyForConnectWallet = paramData?.privKey;
    }
    if (paramData?.enabledStatus === true) {
      list.push(paramData);
    }
  });
  return list;
}

function cloneTokenList(data) {
  return (data || []).map(item => ({...item}));
}

function filterTokenGroups(currencyList) {
  const filteredNetworks = currencyList?.filter(item => {
    if (
      item?.contractAddress == '' ||
      (item?.evmType != 'ETH' && item?.evmType != 'BNB')
    ) {
      return true;
    }
    return false;
  });
  const filteredTokensErc20 = currencyList?.filter(item => {
    if (
      item?.contractAddress != '' &&
      item?.evmType == 'ETH' &&
      item?.tokenType == 'ERC20'
    ) {
      return true;
    }
    return false;
  });
  const filteredTokensBep20 = currencyList?.filter(item => {
    if (
      item?.contractAddress != '' &&
      item?.evmType == 'BNB' &&
      item?.tokenType === 'BEP20'
    ) {
      return true;
    }
    return false;
  });
  return {filteredNetworks, filteredTokensErc20, filteredTokensBep20};
}

/** On-chain balances only (multicall + parallel native fetches). */
export async function fetchOnChainBalances(data) {
  const currencyList = cloneTokenList(data);
  const {filteredNetworks, filteredTokensErc20, filteredTokensBep20} =
    filterTokenGroups(currencyList);

  const [ethMulti, bnbMulti] = await Promise.all([
    getBalanceMultiCall(filteredTokensErc20, WalletConstants.ETH_RPC),
    getBalanceMultiCall(filteredTokensBep20, WalletConstants.BNB_RPC),
  ]);
  const erc20Result = ethMulti?.result || [];
  const bep20Result = bnbMulti?.result || [];

  await Promise.all(
    filteredNetworks.map(async (item, index) => {
      const {balance, accurateBal} = await getBalance(item);
      filteredNetworks[index].balance = parseFloat(balance);
      filteredNetworks[index].accurateBal = accurateBal;
    }),
  );

  return [...filteredNetworks, ...erc20Result, ...bep20Result];
}

export async function fetchFiatPrices(data, fiatSymbol, {forceRefresh = false} = {}) {
  const list = cloneTokenList(data);
  if (isEmpty(list)) {
    return list;
  }

  const partDta = list.map(item => ({
    contractAddress: item?.contractAddress,
    currencySymbol: item?.currencySymbol,
    imgUrl: item?.imgUrl,
    fiatVal: item?.fiatVal,
    capId: item?.capId,
  }));

  if (!forceRefresh && applyFiatCacheToData(list, fiatSymbol, partDta)) {
    return list;
  }

  try {
    const params = {
      fiatSymbol,
      walletArr: partDta,
    };
    const {currencyListRes = []} = await updateCurrencyData(params);

    for (let c = 0; c < list.length; c++) {
      list[c].imgUrl =
        currencyListRes[c]?.imgUrl == '' ? '' : currencyListRes[c]?.imgUrl;
      list[c].fiatVal =
        currencyListRes[c]?.fiatVal ?? list[c]?.fiatVal ?? 0;
    }
    storeFiatCache(fiatSymbol, partDta, list);
  } catch (err) {
    console.log(err, 'err on fetchFiatPrices');
  }

  return list;
}

export function updateResultOrder(finalResult, data) {
  const positionMap = new Map();
  data.forEach((obj, index) => {
    positionMap.set(obj._id, index);
  });

  finalResult.sort((a, b) => {
    const positionA = positionMap.get(a._id);
    const positionB = positionMap.get(b._id);
    return positionA - positionB;
  });

  return finalResult;
}

export function sortFiatValByBalance(formatedresult) {
  formatedresult?.sort((a, b) => {
    const aVal = parseFloat(a.balance * a.fiatVal);
    const bVal = parseFloat(b.balance * b.fiatVal);
    return bVal - aVal;
  });
  return formatedresult;
}

function mergePricedWithBalances(balancedItems, pricedItems) {
  const priceById = new Map();
  pricedItems.forEach(item => {
    if (item?._id != null) {
      priceById.set(item._id, item);
    }
  });

  return balancedItems.map(item => {
    const priced = priceById.get(item._id);
    if (!priced) {
      return item;
    }
    return {
      ...item,
      imgUrl: priced.imgUrl == '' ? '' : priced.imgUrl ?? item.imgUrl,
      fiatVal: priced.fiatVal ?? item.fiatVal ?? 0,
    };
  });
}

/**
 * Fetches fiat prices and on-chain balances in parallel, then merges by _id.
 * forcePriceRefresh bypasses the 60s fiat cache (pull-to-refresh / wallet switch).
 */
export async function fetchWalletBalances(
  data,
  fiatSymbol,
  {forcePriceRefresh = false} = {},
) {
  if (isEmpty(data)) {
    return [];
  }

  const [pricedList, onChainList] = await Promise.all([
    fetchFiatPrices(data, fiatSymbol, {forceRefresh: forcePriceRefresh}),
    fetchOnChainBalances(data),
  ]);

  const merged = mergePricedWithBalances(onChainList, pricedList);
  const ordered = updateResultOrder(merged, data);
  return sortFiatValByBalance(ordered);
}
