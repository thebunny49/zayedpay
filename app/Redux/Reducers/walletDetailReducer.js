import {
  ADD_CURRENCY_DETAILS,
  ADD_SUCCESS,
  ADD_WALLET,
  SEARCH_TOKENS,
  SET_BIOMETRIC,
  SET_DEFAULT_CURRENCY,
  SET_NOTIFICATION_STATUS,
  SET_PASSCODE,
  SET_PASS_WRONG_ATTEMPT,
  SET_SECURITY_TIMER,
  SET_WALLET_INDEX,
} from '../Actions/types';

const initialState = {
  currencyList: [],
};

const initialWalletState = {
  walletList: [],
};

const initialWalletIndexState = {
  index: 0,
};

const initialPasscodeState = {
  passcode: '',
};

const initialBiometricState = {
  biometricStatus: false,
};

const initialNotificationState = {
  notificationStatus: true,
};

const initialCurrencyState = {
  defaultCurrency: {},
};

const initialSecurityTimerState = {
  securityTimerDate: '',
};

const initialPasscodeAttemptState = {
  wrongAttempt: 0,
};

const initialStatus = {
  datas: {},
};

const walletDetailReducer = (state = initialState, action) => {
  switch (action.type) {
    case ADD_CURRENCY_DETAILS:
      return {
        ...state,
        currencyList: action.data,
      };

    default:
      return state;
  }
};

//new
const walletReducer = (state = initialWalletState, action) => {
  switch (action.type) {
    case ADD_WALLET:
      return {
        ...state,
        walletList: action.data,
      };
    default:
      return state;
  }
};

const walletIndexReducer = (state = initialWalletIndexState, action) => {
  switch (action.type) {
    case SET_WALLET_INDEX:
      return {
        ...state,
        index: action.data,
      };

    default:
      return state;
  }
};

const passcodeReducer = (state = initialPasscodeState, action) => {
  switch (action.type) {
    case SET_PASSCODE:
      return {
        ...state,
        passcode: action.data,
      };

    default:
      return state;
  }
};

const biometricReducer = (state = initialBiometricState, action) => {
  switch (action.type) {
    case SET_BIOMETRIC:
      return {
        ...state,
        biometricStatus: action.data,
      };

    default:
      return state;
  }
};

const notificationStatusReducer = (
  state = initialNotificationState,
  action,
) => {
  switch (action.type) {
    case SET_NOTIFICATION_STATUS:
      return {
        ...state,
        notificationStatus: action.data,
      };

    default:
      return state;
  }
};

const defaultCurrencyReducer = (state = initialCurrencyState, action) => {
  switch (action.type) {
    case SET_DEFAULT_CURRENCY:
      return {
        ...state,
        defaultCurrency: action.data,
      };

    default:
      return state;
  }
};

const securityTimerReducer = (state = initialSecurityTimerState, action) => {
  switch (action.type) {
    case SET_SECURITY_TIMER:
      return {
        ...state,
        securityTimerDate: action.data,
      };

    default:
      return state;
  }
};

const passcodeWrongAttemptReducer = (
  state = initialPasscodeAttemptState,
  action,
) => {
  switch (action.type) {
    case SET_PASS_WRONG_ATTEMPT:
      return {
        ...state,
        wrongAttempt: action.data,
      };

    default:
      return state;
  }
};

const successTransactionReducer = (state = initialStatus, action) => {
  switch (action.type) {
    case ADD_SUCCESS:
      return {
        ...state,
        datas: action.data,
      };
    default:
      return state;
  }
};

export {
  walletDetailReducer,
  walletReducer,
  walletIndexReducer,
  passcodeReducer,
  biometricReducer,
  notificationStatusReducer,
  defaultCurrencyReducer,
  securityTimerReducer,
  passcodeWrongAttemptReducer,
  successTransactionReducer,
};
