import axios from 'axios';
import isEmpty from './isEmpty';
import {updateCurrencyData} from '../../api/Actions';
import {getCoingeckoIdForSymbol} from '../../config/Wallet/CoingeckoIds';
import {
  getBalance,
  getBalanceMultiCall,
} from '../../BlockChainActions/getBalance';
import {WalletConstants} from '../../config/Wallet/WalletConstants';
import {enrichTokenIconMeta} from '../../config/Wallet/tokenIconMeta';
import {getCustomNetworks} from '../../BlockChainActions/NetworkStore';
import {getEvmRpcURls} from '../../BlockChainActions/EVMActions';
import {
  getNetworkLookupName,
  getRpcGroupKey,
  isCustomNetworkNative,
  isDefaultMainnetNative,
  isPolygonLikeToken,
  isTestnetToken,
} from '../../config/Wallet/networkResolver';
import {
  clearAdminFundListCache,
  fetchAdminFundList,
  applyAdminFundBalances,
  prefetchAdminFundList,
} from './adminFundBalances';

export {prefetchAdminFundList};

const FIAT_CACHE_TTL_MS = 120000;

let fiatPriceCache = {
  fiatSymbol: '',
  tokenKey: '',
  entries: {},
  fetchedAt: 0,
};
const walletBalancesInFlight = new Map();

function buildWalletBalancesRequestKey(tokenList, fiatSymbol, forcePriceRefresh) {
  const tokenKey = (tokenList || [])
    .map(
      item =>
        `${String(item?._id ?? '')}:${String(item?.walletaddress ?? '')}:${normalizeContractAddress(item?.contractAddress)}:${String(item?.currencySymbol ?? '').toUpperCase()}`,
    )
    .join('|');
  return `${String(fiatSymbol || '').toLowerCase()}|${forcePriceRefresh ? 'force' : 'cached'}|${tokenKey}`;
}

function normalizeContractAddress(addr) {
  return String(addr || '').trim().toLowerCase();
}

function fiatEntryKey(item) {
  return `${item?.capId || ''}|${normalizeContractAddress(item?.contractAddress)}|${String(item?.currencySymbol || '').trim().toUpperCase()}`;
}

/** Parse API / stored price for balance math (balance * fiatVal). */
export function parseTokenFiatPrice(value) {
  const n = parseFloat(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

/** Parse 24h change percent from API / stored value. */
export function parseTokenChangePercent(value) {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : null;
}

/** Display 24h change as a compact signed percent (e.g. -2.60%, +0.72%). */
export function formatToken24hChange(value) {
  const n = parseTokenChangePercent(value);
  if (n == null || Math.abs(n) < 0.005) {
    return '0.00%';
  }
  return `${n > 0 ? '+' : ''}${n.toFixed(2)}%`;
}

/**
 * Backend echoes stale fiatVal from the request — never send cached prices.
 * Match response rows by capId + contract + symbol (not array index only).
 */
export function buildWalletPriceRequestArr(list) {
  return (list || []).map(item => ({
    contractAddress: item?.contractAddress ?? '',
    currencySymbol: item?.currencySymbol,
    imgUrl: item?.imgUrl ?? '',
    fiatVal: 0,
    capId: item?.capId,
  }));
}

/**
 * Live market prices from CoinGecko (backend /updatefiatprice can be stale, e.g. ETH ~$3555 vs ~$2135).
 * Overwrites fiatVal for every token we can map; backend is still used for icons only.
 */
function getCoingeckoPlatformForToken(item) {
  const evm = String(item?.evmType || '').toUpperCase();
  const tokenType = String(item?.tokenType || '').toUpperCase();
  if (tokenType === 'BEP20' || evm === 'BNB') {
    return 'binance-smart-chain';
  }
  if (isPolygonLikeToken(item)) {
    return 'polygon-pos';
  }
  if (tokenType === 'ERC20' || evm === 'ETH') {
    return 'ethereum';
  }
  if (tokenType === 'TRC20' || evm === 'TRX') {
    return 'tron';
  }
  return null;
}

function applyTokenPriceFromCgPayload(item, payload, fiat) {
  const live = parseTokenFiatPrice(payload?.[fiat]);
  if (live <= 0) {
    return item;
  }
  const next = {...item, fiatVal: live};
  const change24h = parseFloat(payload?.[`${fiat}_24h_change`]);
  if (Number.isFinite(change24h)) {
    next.change = change24h;
  }
  return next;
}

async function fetchCoingeckoContractPriceMap(items, fiat) {
  const byPlatform = new Map();
  (items || []).forEach(item => {
    const contract = normalizeContractAddress(item?.contractAddress);
    if (!contract) {
      return;
    }
    const platform = getCoingeckoPlatformForToken(item);
    if (!platform) {
      return;
    }
    if (!byPlatform.has(platform)) {
      byPlatform.set(platform, new Set());
    }
    byPlatform.get(platform).add(contract);
  });

  const priceMap = new Map();
  await Promise.all(
    [...byPlatform.entries()].map(async ([platform, addressSet]) => {
      const addresses = [...addressSet].join(',');
      try {
        const res = await axios.get(
          `https://api.coingecko.com/api/v3/simple/token_price/${platform}`,
          {
            params: {
              contract_addresses: addresses,
              vs_currencies: fiat,
              include_24hr_change: true,
            },
          },
        );
        const rows = res?.data || {};
        Object.keys(rows).forEach(addr => {
          priceMap.set(
            `${platform}:${normalizeContractAddress(addr)}`,
            rows[addr],
          );
        });
      } catch (err) {
        console.log(err, 'fetchCoingeckoContractPriceMap');
      }
    }),
  );
  return priceMap;
}

async function applyLiveMarketPricesFromCoingecko(list, fiatSymbol) {
  const fiat = String(fiatSymbol || 'usd').trim().toLowerCase();
  let priced = [...(list || [])];

  const ids = [
    ...new Set(
      priced
        .map(item => getCoingeckoIdForSymbol(item?.currencySymbol))
        .filter(Boolean),
    ),
  ];

  if (ids.length > 0) {
    try {
      const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids.join(
        ',',
      )}&vs_currencies=${fiat}&include_24hr_change=true`;
      const res = await axios.get(url);
      const prices = res?.data || {};

      priced = priced.map(item => {
        if (isTestnetToken(item)) {
          return {...item, fiatVal: 0, change: 0};
        }
        const cgId = getCoingeckoIdForSymbol(item?.currencySymbol);
        if (!cgId || !prices[cgId]) {
          return item;
        }
        return applyTokenPriceFromCgPayload(item, prices[cgId], fiat);
      });
    } catch (err) {
      console.log(err, 'applyLiveMarketPricesFromCoingecko symbol');
    }
  } else {
    priced = priced.map(item =>
      isTestnetToken(item) ? {...item, fiatVal: 0, change: 0} : item,
    );
  }

  const contractCandidates = priced.filter(
    item =>
      !isTestnetToken(item) &&
      !isEmpty(item?.contractAddress) &&
      parseTokenFiatPrice(item?.fiatVal) <= 0,
  );
  if (contractCandidates.length === 0) {
    return priced;
  }

  try {
    const contractPrices = await fetchCoingeckoContractPriceMap(
      contractCandidates,
      fiat,
    );
    return priced.map(item => {
      if (parseTokenFiatPrice(item?.fiatVal) > 0) {
        return item;
      }
      const contract = normalizeContractAddress(item?.contractAddress);
      const platform = getCoingeckoPlatformForToken(item);
      if (!contract || !platform) {
        return item;
      }
      const payload = contractPrices.get(`${platform}:${contract}`);
      if (!payload) {
        return item;
      }
      return applyTokenPriceFromCgPayload(item, payload, fiat);
    });
  } catch (err) {
    console.log(err, 'applyLiveMarketPricesFromCoingecko contract');
    return priced;
  }
}

/** Prefer live CoinGecko fiat when both backend and CG returned a price. */
export function mergeCoingeckoFiatPrices(priced, cgList) {
  const cgById = new Map();
  (cgList || []).forEach(item => {
    if (item?._id != null) {
      cgById.set(item._id, item);
    }
  });

  return (priced || []).map(item => {
    const cg = cgById.get(item._id);
    const live = cg ? parseTokenFiatPrice(cg.fiatVal) : 0;
    if (live <= 0) {
      return item;
    }
    return {
      ...item,
      fiatVal: live,
      change: cg.change ?? item.change,
    };
  });
}

export function applyFiatPricesFromApiResponse(list, currencyListRes) {
  const priceByKey = new Map();
  (currencyListRes || []).forEach(row => {
    if (row) {
      priceByKey.set(fiatEntryKey(row), row);
    }
  });

  return (list || []).map((item, index) => {
    const matched =
      priceByKey.get(fiatEntryKey(item)) ?? currencyListRes?.[index];
    if (!matched) {
      return item;
    }

    const next = {
      ...item,
      imgUrl: matched.imgUrl === '' ? '' : matched.imgUrl ?? item.imgUrl,
      fiatVal: parseTokenFiatPrice(matched.fiatVal),
    };
    const parsedChange = parseFloat(matched.change);
    if (Number.isFinite(parsedChange)) {
      next.change = parsedChange;
    }
    return next;
  });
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
  clearAdminFundListCache();
}

export {clearAdminFundListCache};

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

/** True when Redux/persisted home list matches the active wallet's enabled tokens. */
export function isWalletListCacheValid(cachedList, fingerprint) {
  if (!fingerprint || isEmpty(cachedList)) {
    return false;
  }
  const cachedIds = (cachedList || [])
    .map(t => String(t?._id ?? ''))
    .sort()
    .join(',');
  return cachedIds === fingerprint;
}

/**
 * Instant list for Send/Receive: Redux cache when valid, else enabled wallet tokens.
 */
export function resolveTokenListSnapshot(walletDetails, walletIndex, cachedList) {
  const fingerprint = getWalletTokensFingerprint(walletDetails, walletIndex);
  const tokens = getEnabledWalletTokens(walletDetails, walletIndex);
  const hasCache = isWalletListCacheValid(cachedList, fingerprint);
  return {
    fingerprint,
    tokens,
    initialList: hasCache ? cachedList : tokens,
    forcePriceRefresh: !hasCache,
  };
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

function hasTokenContract(item) {
  return normalizeContractAddress(item?.contractAddress) !== '';
}

/** Built-in mainnet native coins only (ETH, BNB, MATIC, BTC, TRX). */
function isNativeCoinToken(item) {
  return isDefaultMainnetNative(item);
}

function isBep20ContractToken(item, customNetworks = []) {
  if (!hasTokenContract(item)) {
    return false;
  }
  if (isPolygonLikeToken(item, customNetworks)) {
    return false;
  }
  return item?.tokenType === 'BEP20' || item?.evmType === 'BNB';
}

function isPolygonContractToken(item, customNetworks = []) {
  if (!hasTokenContract(item)) {
    return false;
  }
  return isPolygonLikeToken(item, customNetworks);
}

function isErc20ContractToken(item, customNetworks = []) {
  if (!hasTokenContract(item)) {
    return false;
  }
  if (
    isBep20ContractToken(item, customNetworks) ||
    isTrc20ContractToken(item) ||
    isPolygonContractToken(item, customNetworks)
  ) {
    return false;
  }
  // Ethereum mainnet ERC20 tokens.
  return true;
}

function isTrc20ContractToken(item) {
  return (
    hasTokenContract(item) &&
    item?.tokenType === 'TRC20' &&
    item?.evmType !== 'ETH' &&
    item?.evmType !== 'BNB'
  );
}

/** Rows that must not use ETH native balance (e.g. ARB with missing contract in catalog). */
function isUnconfiguredToken(item, customNetworks = []) {
  return (
    !isNativeCoinToken(item) &&
    !isCustomNetworkNative(item) &&
    !isErc20ContractToken(item, customNetworks) &&
    !isBep20ContractToken(item, customNetworks) &&
    !isPolygonContractToken(item, customNetworks) &&
    !isTrc20ContractToken(item)
  );
}

async function resolveRpcUrlForToken(item, customNetworks) {
  const lookup = getNetworkLookupName(item);
  const {rpcUrl} = await getEvmRpcURls({
    tokenType: item?.tokenType,
    evmType: item?.evmType,
    currencyName: lookup,
    networkName: lookup,
    customNetworks,
  });
  return rpcUrl;
}

/** Multicall per RPC so custom testnet tokens use the user-provided endpoint. */
async function fetchContractBalancesGrouped(tokens, customNetworks) {
  if (!tokens?.length) {
    return [];
  }
  const groups = new Map();
  tokens.forEach(token => {
    const key = getRpcGroupKey(token, customNetworks);
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(token);
  });

  const merged = [];
  await Promise.all(
    [...groups.values()].map(async groupTokens => {
      const rpcUrl = await resolveRpcUrlForToken(groupTokens[0], customNetworks);
      if (!rpcUrl) {
        groupTokens.forEach(t => merged.push(zeroBalanceFields(t)));
        return;
      }
      try {
        const {result} = await getBalanceMultiCall(groupTokens, rpcUrl);
        merged.push(...(result || []));
      } catch (e) {
        console.log('fetchContractBalancesGrouped', e);
        groupTokens.forEach(t => merged.push(zeroBalanceFields(t)));
      }
    }),
  );
  return merged;
}

function filterTokenGroups(currencyList, customNetworks = []) {
  const list = currencyList || [];
  return {
    filteredNetworks: list.filter(isNativeCoinToken),
    filteredCustomNatives: list.filter(isCustomNetworkNative),
    filteredTokensErc20: list.filter(item =>
      isErc20ContractToken(item, customNetworks),
    ),
    filteredTokensBep20: list.filter(item =>
      isBep20ContractToken(item, customNetworks),
    ),
    filteredTokensPolygon: list.filter(item =>
      isPolygonContractToken(item, customNetworks),
    ),
    filteredTrc20: list.filter(isTrc20ContractToken),
    unconfigured: list.filter(item =>
      isUnconfiguredToken(item, customNetworks),
    ),
  };
}

function zeroBalanceFields(item) {
  return {...item, balance: 0, accurateBal: 0};
}

/** Preserve input order and include every token (nothing dropped from multicall grouping). */
function assembleOnChainResults(originalList, fetchedById) {
  return (originalList || []).map(item => {
    const row = fetchedById.get(item?._id);
    return row != null ? row : zeroBalanceFields(item);
  });
}

/** On-chain balances only (multicall + parallel native fetches). */
export async function fetchOnChainBalances(data) {
  const currencyList = cloneTokenList(data);
  const customNetworks = await getCustomNetworks();
  const {
    filteredNetworks,
    filteredCustomNatives,
    filteredTokensErc20,
    filteredTokensBep20,
    filteredTokensPolygon,
    filteredTrc20,
    unconfigured,
  } = filterTokenGroups(currencyList, customNetworks);

  const balanceOptions = {customNetworks};

  const [erc20Result, bep20Result, polygonResult] = await Promise.all([
    fetchContractBalancesGrouped(filteredTokensErc20, customNetworks),
    fetchContractBalancesGrouped(filteredTokensBep20, customNetworks),
    fetchContractBalancesGrouped(filteredTokensPolygon, customNetworks),
  ]);

  const nativeRows = [...filteredNetworks, ...filteredCustomNatives];
  await Promise.all(
    nativeRows.map(async (item, index) => {
      const {balance, accurateBal} = await getBalance(item, balanceOptions);
      nativeRows[index].balance = parseFloat(balance);
      nativeRows[index].accurateBal = accurateBal;
    }),
  );

  await Promise.all(
    filteredTrc20.map(async (item, index) => {
      const {balance, accurateBal} = await getBalance(item, balanceOptions);
      filteredTrc20[index].balance = parseFloat(balance);
      filteredTrc20[index].accurateBal = accurateBal;
    }),
  );

  unconfigured.forEach((item, index) => {
    unconfigured[index] = zeroBalanceFields(item);
  });

  const fetchedById = new Map();
  [
    ...nativeRows,
    ...erc20Result,
    ...bep20Result,
    ...polygonResult,
    ...filteredTrc20,
    ...unconfigured,
  ].forEach(item => {
    if (item?._id != null) {
      fetchedById.set(item._id, item);
    }
  });

  return assembleOnChainResults(currencyList, fetchedById);
}

export async function fetchFiatPrices(data, fiatSymbol, {forceRefresh = false} = {}) {
  const list = cloneTokenList(data).map(enrichTokenIconMeta);
  if (isEmpty(list)) {
    return list;
  }

  const customNetworks = await getCustomNetworks();
  const zeroTestnetFiat = rows =>
    (rows || []).map(item =>
      isTestnetToken(item, customNetworks)
        ? {...item, fiatVal: 0, change: 0}
        : item,
    );

  const partDta = buildWalletPriceRequestArr(list);

  if (!forceRefresh && applyFiatCacheToData(list, fiatSymbol, partDta)) {
    return zeroTestnetFiat(list);
  }

  try {
    const params = {
      fiatSymbol,
      walletArr: partDta,
    };
    const [apiRes, cgPriced] = await Promise.all([
      updateCurrencyData(params),
      applyLiveMarketPricesFromCoingecko(list, fiatSymbol),
    ]);
    const currencyListRes = apiRes?.currencyListRes ?? [];
    let priced = applyFiatPricesFromApiResponse(list, currencyListRes);
    priced = mergeCoingeckoFiatPrices(priced, cgPriced);
    storeFiatCache(fiatSymbol, partDta, priced);
    return zeroTestnetFiat(priced);
  } catch (err) {
    console.log(err, 'err on fetchFiatPrices');
  }

  return zeroTestnetFiat(list);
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
    const next = {
      ...item,
      imgUrl: priced.imgUrl == '' ? '' : priced.imgUrl ?? item.imgUrl,
      fiatVal: parseTokenFiatPrice(priced.fiatVal ?? item.fiatVal),
    };
    const parsedChange = parseFloat(priced.change ?? item.change);
    if (Number.isFinite(parsedChange)) {
      next.change = parsedChange;
    }
    return next;
  });
}

function buildWalletBalanceResult(onChainList, pricedList, fundList, tokenList) {
  const merged = mergePricedWithBalances(onChainList, pricedList);
  const withAdminFunds = applyAdminFundBalances(merged, fundList);
  const ordered = updateResultOrder(withAdminFunds, tokenList);
  return sortFiatValByBalance(ordered);
}

/**
 * Fetches fiat prices and on-chain balances in parallel, then merges by _id.
 * forcePriceRefresh bypasses the 60s fiat cache (pull-to-refresh / wallet switch).
 * onPartialUpdate fires when fiat + admin dummy balance are ready (before slow RPC).
 */
export async function fetchWalletBalances(
  data,
  fiatSymbol,
  {forcePriceRefresh = false, onPartialUpdate} = {},
) {
  if (isEmpty(data)) {
    return [];
  }

  const tokenList = (data || []).map(enrichTokenIconMeta);
  const requestKey = buildWalletBalancesRequestKey(
    tokenList,
    fiatSymbol,
    forcePriceRefresh,
  );
  const existingInFlight = walletBalancesInFlight.get(requestKey);
  if (existingInFlight) {
    if (onPartialUpdate) {
      if (existingInFlight.partialResult) {
        onPartialUpdate(existingInFlight.partialResult);
      } else {
        existingInFlight.partialListeners.push(onPartialUpdate);
      }
    }
    return existingInFlight.promise;
  }

  const inFlightState = {
    partialListeners: onPartialUpdate ? [onPartialUpdate] : [],
    partialResult: null,
    promise: null,
  };

  const task = (async () => {
    console.log('[WalletBalance] fetching on-chain + fiat + admin dummy balance...');

    const pricedPromise = fetchFiatPrices(tokenList, fiatSymbol, {
      forceRefresh: forcePriceRefresh,
    });
    const onChainPromise = fetchOnChainBalances(tokenList);
    const fundPromise = fetchAdminFundList({forceRefresh: forcePriceRefresh});

    Promise.all([pricedPromise, fundPromise])
      .then(([pricedList, fundList]) => {
        const placeholderOnChain = cloneTokenList(tokenList);
        const partial = buildWalletBalanceResult(
          placeholderOnChain,
          pricedList,
          fundList,
          tokenList,
        );
        inFlightState.partialResult = partial;
        inFlightState.partialListeners.forEach(cb => {
          try {
            cb(partial);
          } catch (e) {}
        });
      })
      .catch(e => console.log('[WalletBalance] partial update', e));

    const [pricedList, onChainList, fundList] = await Promise.all([
      pricedPromise,
      onChainPromise,
      fundPromise,
    ]);

    const sorted = buildWalletBalanceResult(
      onChainList,
      pricedList,
      fundList,
      tokenList,
    );

    console.log(
      '[WalletBalance] fetch complete — tokens with balance:',
      sorted
        .filter(t => parseFloat(t?.balance) > 0 || parseFloat(t?.accurateBal) > 0)
        .map(t => ({
          symbol: t?.currencySymbol,
          balance: t?.balance,
          accurateBal: t?.accurateBal,
        })),
    );

    return sorted;
  })().finally(() => {
    walletBalancesInFlight.delete(requestKey);
  });

  inFlightState.promise = task;
  walletBalancesInFlight.set(requestKey, inFlightState);
  return task;
}
