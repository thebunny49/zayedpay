'use strict';

import {setMarketListCache} from '../../Redux/Actions/appCacheAction';
import {CACHE_TTL, isCacheFresh} from '../../Global/Helper/appCacheHelpers';

/** CoinGecko list endpoint uses numbers; detail endpoint uses { usd: number }. */
export const pickUsdAmount = field => {
  if (field == null) {
    return undefined;
  }
  if (typeof field === 'number' && Number.isFinite(field)) {
    return field;
  }
  if (typeof field === 'object') {
    const usd = field.usd;
    if (typeof usd === 'number' && Number.isFinite(usd)) {
      return usd;
    }
  }
  return undefined;
};

export const formatNumber = value => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return '0';
  }
  try {
    return numeric.toLocaleString('en-US');
  } catch {
    const parts = Math.floor(Math.abs(numeric)).toString().split('');
    const withCommas = [];
    for (let i = parts.length - 1, count = 0; i >= 0; i--, count++) {
      if (count > 0 && count % 3 === 0) {
        withCommas.unshift(',');
      }
      withCommas.unshift(parts[i]);
    }
    const prefix = numeric < 0 ? '-' : '';
    return `${prefix}${withCommas.join('')}`;
  }
};

export const formatCurrency = value => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return '$0.00';
  }
  if (numeric < 1) {
    return `$${numeric.toFixed(6)}`;
  }
  try {
    return `$${numeric.toLocaleString('en-US', {maximumFractionDigits: 2})}`;
  } catch {
    return `$${formatNumber(numeric)}`;
  }
};

export const formatPercent = value => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return '0.00%';
  }
  return `${numeric >= 0 ? '+' : ''}${numeric.toFixed(2)}%`;
};

/** Unified market fields for the detail card (list row + optional detail API). */
export const buildMarketDisplay = (listItem, detailInfo) => {
  const md = detailInfo?.market_data || {};

  return {
    currentPrice:
      pickUsdAmount(md.current_price) ?? pickUsdAmount(listItem?.current_price),
    marketCap: pickUsdAmount(md.market_cap) ?? pickUsdAmount(listItem?.market_cap),
    volume24h:
      pickUsdAmount(md.total_volume) ?? pickUsdAmount(listItem?.total_volume),
    circulatingSupply:
      md.circulating_supply ?? listItem?.circulating_supply,
    ath: pickUsdAmount(md.ath) ?? pickUsdAmount(listItem?.ath),
    change24h:
      md.price_change_percentage_24h ?? listItem?.price_change_percentage_24h,
    rank: detailInfo?.market_cap_rank ?? listItem?.market_cap_rank,
  };
};

export const hasMarketDisplayValues = display =>
  Number.isFinite(Number(display?.currentPrice));

/** List endpoint includes enough fields for the detail panel without a second API call. */
export const hasFullListMarketData = listItem => {
  if (!listItem) {
    return false;
  }
  const display = buildMarketDisplay(listItem, null);
  return (
    hasMarketDisplayValues(display) &&
    display.marketCap != null &&
    display.volume24h != null
  );
};

export const isDetailForToken = (detailInfo, tokenId) =>
  Boolean(tokenId && detailInfo?.id === tokenId);

export const COINGECKO_MARKETS_URL =
  'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=24h';

let marketListPrefetchInFlight = null;

/** Warm market list in Redux when the tab navigator mounts. */
export const prefetchMarketList = async (dispatch, getState) => {
  if (marketListPrefetchInFlight) {
    return marketListPrefetchInFlight;
  }

  marketListPrefetchInFlight = (async () => {
    try {
      const market = getState()?.appCacheReducer?.market;
      if (
        market?.list?.length > 0 &&
        isCacheFresh(market.listFetchedAt, CACHE_TTL.MARKET_LIST)
      ) {
        return;
      }
      const result = await fetchCoinGeckoJson(COINGECKO_MARKETS_URL);
      const safeResult = Array.isArray(result) ? result : [];
      if (safeResult.length > 0) {
        dispatch(setMarketListCache(safeResult));
      }
    } catch (e) {
      console.log('prefetchMarketList', e);
    } finally {
      marketListPrefetchInFlight = null;
    }
  })();

  return marketListPrefetchInFlight;
};

const FETCH_TIMEOUT_MS = 20000;
const MAX_COINGECKO_RETRIES = 3;
const RETRY_BASE_MS = 600;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function fetchCoinGeckoJsonOnce(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {signal: controller.signal});
    if (!response.ok) {
      const err = new Error(`CoinGecko HTTP ${response.status}`);
      err.status = response.status;
      throw err;
    }
    const data = await response.json();
    if (data?.status?.error_code) {
      const err = new Error(
        data?.status?.error_message || 'CoinGecko API error',
      );
      err.status = data?.status?.error_code;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

/** Fetch with retry/backoff for rate limits (429) and transient errors. */
export async function fetchCoinGeckoJson(url) {
  let lastError;
  for (let attempt = 0; attempt < MAX_COINGECKO_RETRIES; attempt++) {
    try {
      return await fetchCoinGeckoJsonOnce(url);
    } catch (e) {
      lastError = e;
      const status = e?.status;
      const retryable =
        status === 429 || status === 502 || status === 503 || status === 504;
      if (!retryable || attempt === MAX_COINGECKO_RETRIES - 1) {
        throw e;
      }
      await sleep(RETRY_BASE_MS * Math.pow(2, attempt));
    }
  }
  throw lastError;
}
