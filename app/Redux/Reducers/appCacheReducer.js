import {ADD_SUCCESS} from '../Actions/types';
import {
  SET_DAPP_CATEGORIES_CACHE,
  SET_DAPP_LIST_CACHE,
  SET_SWAP_NETWORKS_CACHE,
  SET_WALLET_ACTIVITY_CACHE,
  SET_MARKET_LIST_CACHE,
  SET_MARKET_DETAIL_CACHE,
  SET_HOME_DAPPS_CACHE,
  INVALIDATE_WALLET_ACTIVITY_CACHE,
} from '../Actions/types';
import {sortCategoriesWithAllFirst} from '../../Global/Helper/dappDataHelpers';

const initialState = {
  dapp: {
    categories: [],
    categoriesFetchedAt: 0,
    listsByCategory: {},
  },
  swap: {
    walletKey: '',
    networks: [],
    selectedNetwork: '',
    fetchedAt: 0,
  },
  walletActivity: {
    walletKey: '',
    activity: [],
    fetchedAt: 0,
  },
  market: {
    list: [],
    listFetchedAt: 0,
    detailsByTokenId: {},
  },
  homeDapps: {
    items: [],
    fetchedAt: 0,
  },
};

const appCacheReducer = (state = initialState, action) => {
  switch (action.type) {
    case SET_DAPP_CATEGORIES_CACHE:
      return {
        ...state,
        dapp: {
          ...state.dapp,
          categories: sortCategoriesWithAllFirst(action.data || []),
          categoriesFetchedAt: Date.now(),
        },
      };

    case SET_DAPP_LIST_CACHE: {
      const categoryId = String(action.categoryId ?? 'All');
      return {
        ...state,
        dapp: {
          ...state.dapp,
          listsByCategory: {
            ...state.dapp.listsByCategory,
            [categoryId]: {
              data: action.data,
              fetchedAt: Date.now(),
            },
          },
        },
      };
    }

    case SET_SWAP_NETWORKS_CACHE:
      return {
        ...state,
        swap: {
          walletKey: action.data?.walletKey || '',
          networks: action.data?.networks || [],
          selectedNetwork: action.data?.selectedNetwork || '',
          fetchedAt: Date.now(),
        },
      };

    case SET_WALLET_ACTIVITY_CACHE:
      return {
        ...state,
        walletActivity: {
          walletKey: action.data?.walletKey || '',
          activity: action.data?.activity || [],
          fetchedAt: Date.now(),
        },
      };

    case INVALIDATE_WALLET_ACTIVITY_CACHE:
    case ADD_SUCCESS:
      return {
        ...state,
        walletActivity: {
          walletKey: '',
          activity: [],
          fetchedAt: 0,
        },
      };

    case SET_MARKET_LIST_CACHE:
      return {
        ...state,
        market: {
          ...state.market,
          list: action.data || [],
          listFetchedAt: Date.now(),
        },
      };

    case SET_MARKET_DETAIL_CACHE: {
      const tokenId = String(action.tokenId || '');
      if (!tokenId) {
        return state;
      }
      return {
        ...state,
        market: {
          ...state.market,
          detailsByTokenId: {
            ...state.market.detailsByTokenId,
            [tokenId]: {
              data: action.data,
              fetchedAt: Date.now(),
            },
          },
        },
      };
    }

    case SET_HOME_DAPPS_CACHE:
      return {
        ...state,
        homeDapps: {
          items: action.data || [],
          fetchedAt: Date.now(),
        },
      };

    default:
      return state;
  }
};

export default appCacheReducer;
