import {WalletConstants} from '../../../../config/Wallet/WalletConstants';
import axios from 'axios';

const CURRENCY_LIST_CACHE_MS = 5 * 60 * 1000;
let currencyListCache = null;
let currencyListCacheAt = 0;

export function clearTokenListCache() {
  currencyListCache = null;
  currencyListCacheAt = 0;
}

export const getTokenListApi = async ({forceRefresh = false} = {}) => {
  if (
    !forceRefresh &&
    currencyListCache &&
    Date.now() - currencyListCacheAt < CURRENCY_LIST_CACHE_MS
  ) {
    return {status: true, data: currencyListCache};
  }

  const url = `${WalletConstants.apiURl}/app_v1/currencylist`;
  try {
    const result = await axios({
      method: 'post',
      url,
      data: {},
    });
    const rows = result?.data?.data;
    if (Array.isArray(rows)) {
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
};
