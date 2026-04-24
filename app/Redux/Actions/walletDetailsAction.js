import {type} from '../../../ios/web3.1.2.7';
import {
  ADD_CURRENCY_DETAILS,
  LOG_OUT,
  ADD_WALLET,
  SET_WALLET_INDEX,
  SET_PASSCODE,
  SET_BIOMETRIC,
  SET_NOTIFICATION_STATUS,
  SET_DEFAULT_CURRENCY,
  SET_SECURITY_TIMER,
  SET_PASS_WRONG_ATTEMPT,
  ADD_SUCCESS,
  SEARCH_TOKENS,
} from './types';

//for save
export const addCurrencyDetails = item => ({
  type: ADD_CURRENCY_DETAILS,
  data: item,
});

export const logoutRedux = () => ({
  type: LOG_OUT,
});

//new
export const addWallet = item => ({
  type: ADD_WALLET,
  data: item,
});

export const setWalletIndex = item => ({
  type: SET_WALLET_INDEX,
  data: item,
});

export const setPasscode = item => ({
  type: SET_PASSCODE,
  data: item,
});

export const setBiometric = item => ({
  type: SET_BIOMETRIC,
  data: item,
});

export const setNotificationStatus = item => ({
  type: SET_NOTIFICATION_STATUS,
  data: item,
});

export const setDefaultCurrency = item => ({
  type: SET_DEFAULT_CURRENCY,
  data: item,
});

export const setSecurityTimer = item => ({
  type: SET_SECURITY_TIMER,
  data: item,
});

export const setPassWrongAttempt = item => ({
  type: SET_PASS_WRONG_ATTEMPT,
  data: item,
});

export const setTransactionStatus = item => ({
  type: ADD_SUCCESS,
  data: item,
});
