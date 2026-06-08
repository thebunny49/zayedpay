import {ADD_TOKEN_SEARCH_HISTORY} from '../Actions/types';

const MAX_RECENT = 10;

export const getTokenSearchKey = item => {
  const contract = String(item?.contractAddress || '').trim();
  if (contract) {
    return `${item?.tokenType || ''}:${contract}`.toLowerCase();
  }
  return `${item?.tokenType || ''}:${item?.currencySymbol || ''}`.toUpperCase();
};

const initialState = {
  recentTokens: [],
};

const tokenSearchHistoryReducer = (state = initialState, action) => {
  switch (action.type) {
    case ADD_TOKEN_SEARCH_HISTORY: {
      const entry = action.data;
      if (!entry?.currencySymbol) {
        return state;
      }
      const key = getTokenSearchKey(entry);
      const filtered = state.recentTokens.filter(
        token => getTokenSearchKey(token) !== key,
      );
      return {
        ...state,
        recentTokens: [entry, ...filtered].slice(0, MAX_RECENT),
      };
    }
    default:
      return state;
  }
};

export default tokenSearchHistoryReducer;
