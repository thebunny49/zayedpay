import {WalletConstants} from '../../../../config/Wallet/WalletConstants';
import axios from 'axios';

const CURRENCY_LIST_CACHE_MS = 5 * 60 * 1000;
let currencyListCache = null;
let currencyListCacheAt = 0;
const tokenListInFlight = new Map();

export function clearTokenListCache() {
  currencyListCache = null;
  currencyListCacheAt = 0;
}

export function isCatalogCacheStale() {
  if (!currencyListCache?.length || !currencyListCacheAt) {
    return true;
  }
  return Date.now() - currencyListCacheAt >= CURRENCY_LIST_CACHE_MS;
}

export function getCachedCatalogRows() {
  return currencyListCache?.length ? [...currencyListCache] : [];
}

/** Normalize backend currency rows for Manage Assets / search. */
export function normalizeCatalogRow(row) {
  if (!row || typeof row !== 'object') {
    return null;
  }
  return {
    ...row,
    contractAddress: String(row.contractAddress || '')
      .trim()
      .toLowerCase(),
    decimal: row.decimal ?? row.decimals ?? 18,
    enabledStatus: row.enabledStatus === true,
    isCustomToken: row.isCustomToken === true,
  };
}

export function normalizeCatalogList(rows) {
  if (!Array.isArray(rows)) {
    return [];
  }
  return rows.map(normalizeCatalogRow).filter(Boolean);
}

export const getTokenListApi = async ({forceRefresh = false} = {}) => {
  if (!forceRefresh && currencyListCache && !isCatalogCacheStale()) {
    return {status: true, data: currencyListCache, fromCache: true};
  }

  const requestKey = forceRefresh ? 'force' : 'cached';
  if (tokenListInFlight.has(requestKey)) {
    return tokenListInFlight.get(requestKey);
  }

  const url = `${WalletConstants.apiURl}/app_v1/currencylist`;
  const task = (async () => {
    try {
      const result = await axios({
        method: 'post',
        url,
        data: {},
      });
      const rows = normalizeCatalogList(result?.data?.data);
      if (rows.length > 0) {
        currencyListCache = rows;
        currencyListCacheAt = Date.now();
      }
      return {status: true, data: rows};
    } catch (e) {
      console.log('e getTokenListApi', e?.response);
      return {
        status: false,
        err: e?.toString(),
      };
    }
  })().finally(() => {
    tokenListInFlight.delete(requestKey);
  });

  tokenListInFlight.set(requestKey, task);
  return task;
};
