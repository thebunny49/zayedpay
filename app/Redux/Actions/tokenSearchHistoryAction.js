import {ADD_TOKEN_SEARCH_HISTORY} from './types';

export const addTokenSearchHistory = item => ({
  type: ADD_TOKEN_SEARCH_HISTORY,
  data: item,
});
