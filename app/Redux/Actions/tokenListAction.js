import {SELECTED_TOKEN_LIST, TOKENLISTS} from './types';

//for save
export const selectedTokenList = item => ({
  type: SELECTED_TOKEN_LIST,
  data: item,
});

export const TokenList = item => ({
  type: TOKENLISTS,
  data: item,
});
