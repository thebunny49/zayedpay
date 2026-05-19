import {BNB_JS_CONTENT, DAPP_WEB, ETHER_JS_CONTENT} from '../Actions/types';

const initialState = {
  dappWeb: null,
  bnb: '',
  eth: '',
};

export const DappWebReducer = (state = initialState, action) => {
  switch (action.type) {
    case DAPP_WEB:
      return {
        ...state,
        dappWeb: action.data,
      };

    default:
      return state;
  }
};

export const BNBContentReducer = (state = initialState, action) => {
  switch (action.type) {
    case BNB_JS_CONTENT:
      return {
        ...state,
        bnb: action.data,
      };

    default:
      return state;
  }
};

export const ETHContentReducer = (state = initialState, action) => {
  switch (action.type) {
    case ETHER_JS_CONTENT:
      return {
        ...state,
        eth: action.data,
      };

    default:
      return state;
  }
};
