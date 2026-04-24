import {SELECTED_TOKEN_LIST, TOKENLISTS} from '../Actions/types';

const initialState = {
  tokenList: [],
  tokenLists: [],
};

export const tokenListReducer = (state = initialState, action) => {
  switch (action.type) {
    case SELECTED_TOKEN_LIST:
      return {
        ...state,
        tokenList: action.data,
      };

    default:
      return state;
  }
};

export const tokenListsReducer = (state = initialState, action) => {
  switch (action.type) {
    case TOKENLISTS:
      return {
        ...state,
        tokenLists: action.data,
      };

    default:
      return state;
  }
};
