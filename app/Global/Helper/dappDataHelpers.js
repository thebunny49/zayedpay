'use strict';

import {DappListApi, DappcategoryApi} from '../../api/Actions';
import {
  setDappCategoriesCache,
  setDappListCache,
} from '../../Redux/Actions/appCacheAction';
import {CACHE_TTL, isCacheFresh} from './appCacheHelpers';

/** Backend id for the "All" DApp category tab */
export const ALL_CATEGORY_ID = '65fbbdb17a697dd0f7d4efc5';

export const isAllCategory = category =>
  category?._id === ALL_CATEGORY_ID ||
  String(category?.categoryName || '')
    .trim()
    .toLowerCase() === 'all';

/** Keep "All" as the first category tab regardless of API order. */
export const sortCategoriesWithAllFirst = categories => {
  if (!Array.isArray(categories) || categories.length === 0) {
    return [];
  }
  const allIndex = categories.findIndex(isAllCategory);
  if (allIndex <= 0) {
    return categories;
  }
  const sorted = [...categories];
  const [allCategory] = sorted.splice(allIndex, 1);
  return [allCategory, ...sorted];
};

export const toDappCategoryKey = categoryId =>
  String(categoryId ?? 'All');

export const getDappCacheState = getState =>
  getState()?.appCacheReducer?.dapp ?? {
    categories: [],
    categoriesFetchedAt: 0,
    listsByCategory: {},
  };

let prefetchInFlight = null;
const screenDataInFlight = new Map();

/**
 * Warm DApp categories + "All" list in Redux when the tab navigator mounts
 * so the DApps screen can paint from cache immediately.
 */
export const prefetchDappData = (dispatch, getState) => {
  if (prefetchInFlight) {
    return prefetchInFlight;
  }

  prefetchInFlight = (async () => {
    try {
      await fetchDappScreenData({
        dispatch,
        getState,
        categoryId: 'All',
      });
    } catch (e) {
      console.log(e, 'prefetchDappData');
    } finally {
      prefetchInFlight = null;
    }
  })();

  return prefetchInFlight;
};

/**
 * Fetch only missing or stale DApp cache entries (parallel requests).
 * Returns cached list data when available without waiting on network.
 */
export const fetchDappScreenData = async ({
  dispatch,
  getState,
  categoryId = 'All',
  forceRefresh = false,
} = {}) => {
  const categoryKey = toDappCategoryKey(categoryId);
  const requestKey = `${categoryKey}|${forceRefresh ? 'force' : 'cached'}`;
  if (screenDataInFlight.has(requestKey)) {
    return screenDataInFlight.get(requestKey);
  }

  const task = (async () => {
  const dapp = getDappCacheState(getState);
  const cachedListEntry = dapp.listsByCategory[categoryKey];

  const hasFreshCategories =
    !forceRefresh &&
    isCacheFresh(dapp.categoriesFetchedAt, CACHE_TTL.DAPP_CATEGORIES) &&
    dapp.categories.length > 0;
  const hasFreshList =
    !forceRefresh &&
    isCacheFresh(cachedListEntry?.fetchedAt, CACHE_TTL.DAPP_LIST) &&
    cachedListEntry?.data;

  const result = {
    categories: hasFreshCategories ? dapp.categories : null,
    listData: hasFreshList ? cachedListEntry.data : null,
    fromCache: hasFreshCategories && hasFreshList,
  };

  if (hasFreshCategories && hasFreshList) {
    return result;
  }

  const [categoryRes, listRes] = await Promise.all([
    hasFreshCategories ? Promise.resolve(null) : DappcategoryApi(),
    hasFreshList
      ? Promise.resolve(null)
      : DappListApi({categoryId: categoryKey === 'All' ? 'All' : categoryId}),
  ]);

  if (categoryRes?.status && Array.isArray(categoryRes.data)) {
    const sorted = sortCategoriesWithAllFirst(categoryRes.data);
    dispatch(setDappCategoriesCache(sorted));
    result.categories = sorted;
  } else if (hasFreshCategories) {
    result.categories = dapp.categories;
  }

  if (listRes?.status) {
    dispatch(setDappListCache(categoryKey, listRes.data));
    result.listData = listRes.data;
  } else if (hasFreshList) {
    result.listData = cachedListEntry.data;
  }

  result.fromCache = false;
  return result;
  })().finally(() => {
    screenDataInFlight.delete(requestKey);
  });

  screenDataInFlight.set(requestKey, task);
  return task;
};
