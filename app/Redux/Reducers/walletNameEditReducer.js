import { ADD_WALLET_NAME } from "../Actions/types";

const initialState = {
  walletName: [],
};

const walletNameEditReducer = (state = initialState, action) => {
  switch (action.type) {
    case ADD_WALLET_NAME:
      return {
        ...state,
        walletName: action.data,
      };

    default:
      return state;
  }
};

export default walletNameEditReducer;
