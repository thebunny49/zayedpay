import {ALLOWED_PAIRS} from '../Actions/types';

const initialState = {
  pairs: [],
};

const allowedPairReducer = (state = initialState, action) => {
  switch (action.type) {
    case ALLOWED_PAIRS:
      return {
        ...state,
        pairs: action.data,
      };

    default:
      return state;
  }
};

export default allowedPairReducer;
