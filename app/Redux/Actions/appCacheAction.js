import {
  SET_DAPP_CATEGORIES_CACHE,
  SET_DAPP_LIST_CACHE,
  SET_SWAP_NETWORKS_CACHE,
  SET_WALLET_ACTIVITY_CACHE,
  SET_MARKET_LIST_CACHE,
  SET_MARKET_DETAIL_CACHE,
  SET_HOME_DAPPS_CACHE,
  INVALIDATE_WALLET_ACTIVITY_CACHE,
} from './types';

export const setDappCategoriesCache = categories => ({
  type: SET_DAPP_CATEGORIES_CACHE,
  data: categories,
});

export const setDappListCache = (categoryId, list) => ({
  type: SET_DAPP_LIST_CACHE,
  categoryId,
  data: list,
});

export const setSwapNetworksCache = payload => ({
  type: SET_SWAP_NETWORKS_CACHE,
  data: payload,
});

export const setWalletActivityCache = payload => ({
  type: SET_WALLET_ACTIVITY_CACHE,
  data: payload,
});

export const invalidateWalletActivityCache = () => ({
  type: INVALIDATE_WALLET_ACTIVITY_CACHE,
});

export const setMarketListCache = tokens => ({
  type: SET_MARKET_LIST_CACHE,
  data: tokens,
});

export const setMarketDetailCache = (tokenId, info) => ({
  type: SET_MARKET_DETAIL_CACHE,
  tokenId,
  data: info,
});

export const setHomeDappsCache = dapps => ({
  type: SET_HOME_DAPPS_CACHE,
  data: dapps,
});
