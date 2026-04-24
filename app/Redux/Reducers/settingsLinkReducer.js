import { SETTINGS_LINK } from "../Actions/types";

const initialState = {
  settingsLink: [],
};

const settingsLinkReducer = (state = initialState, action) => {
  switch (action.type) {
    case SETTINGS_LINK:
      return {
        ...state,
        settingsLink: action.data,
      };

    default:
      return state;
  }
};

export default settingsLinkReducer;
