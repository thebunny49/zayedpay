import {combineReducers, createStore} from 'redux';
import {persistReducer, persistStore} from 'redux-persist';
import {
  biometricReducer,
  defaultCurrencyReducer,
  notificationStatusReducer,
  passcodeReducer,
  passcodeWrongAttemptReducer,
  securityTimerReducer,
  successTransactionReducer,
  walletDetailReducer,
  walletIndexReducer,
  walletReducer,
} from '../Redux/Reducers/walletDetailReducer';
import {scanDataReducer} from '../Redux/Reducers/scanDataReducer';
import transactionDataReducer from '../Redux/Reducers/transactionDataReducer';
import walletNameEditReducer from '../Redux/Reducers/walletNameEditReducer';
import seedDataReducer from '../Redux/Reducers/seedDataReducer';
import importWalletReducer from '../Redux/Reducers/importWalletReducer';
import selectedCurrencyListReducer from '../Redux/Reducers/selectedCurrencyListReducer';
import {
  tokenListReducer,
  tokenListsReducer,
} from '../Redux/Reducers/tokenListReducer';
import walletSendDataReducer from './Reducers/walletSendDataReducer';
import settingsLinkReducer from './Reducers/settingsLinkReducer';
import {
  persistBiometric,
  persistNotification,
  persistPasscode,
  persistPasscodeWrongAttempt,
  persistSecurityTimer,
  persistWallet,
  persistWalletIndex,
  persistDefaultFiat,
  persistSelectedCurrencyList,
  persistTokenSearchHistory,
  persistAppCache,
} from './persist';
import tokenSearchHistoryReducer from './Reducers/tokenSearchHistoryReducer';
import {
  DappWebReducer,
  BNBContentReducer,
  ETHContentReducer,
} from './Reducers/DappWebReducer';
import allowedPairReducer from './Reducers/allowedPairReducer';
import appCacheReducer from './Reducers/appCacheReducer';

const appReducer = combineReducers({
  walletDetailReducer: walletDetailReducer,
  scanDataReducer: scanDataReducer,
  transactionDataReducer: transactionDataReducer,
  walletNameEditReducer: walletNameEditReducer,
  seedDataReducer: seedDataReducer,
  importWalletReducer: importWalletReducer,
  selectedCurrencyListReducer: persistReducer(
    persistSelectedCurrencyList,
    selectedCurrencyListReducer,
  ),
  tokenListReducer: tokenListReducer,
  tokenListsReducer: tokenListsReducer,
  walletSendDataReducer: walletSendDataReducer,
  settingsLinkReducer: settingsLinkReducer,
  DappWebReducer: DappWebReducer,
  allowedPairReducer: allowedPairReducer,
  BNBContentReducer: BNBContentReducer,
  ETHContentReducer: ETHContentReducer,

  //new
  walletReducer: persistReducer(persistWallet, walletReducer),
  walletIndexReducer: persistReducer(persistWalletIndex, walletIndexReducer),
  passcodeReducer: persistReducer(persistPasscode, passcodeReducer),
  biometricReducer: persistReducer(persistBiometric, biometricReducer),
  defaultCurrencyReducer: persistReducer(
    persistDefaultFiat,
    defaultCurrencyReducer,
  ),
  notificationStatusReducer: persistReducer(
    persistNotification,
    notificationStatusReducer,
  ),
  securityTimerReducer: persistReducer(
    persistSecurityTimer,
    securityTimerReducer,
  ),
  passcodeWrongAttemptReducer: persistReducer(
    persistPasscodeWrongAttempt,
    passcodeWrongAttemptReducer,
  ),
  successTransactionReducer: successTransactionReducer,
  tokenSearchHistoryReducer: persistReducer(
    persistTokenSearchHistory,
    tokenSearchHistoryReducer,
  ),
  appCacheReducer: persistReducer(persistAppCache, appCacheReducer),
});

const initialState = appReducer({}, {});

const rootReducer = (state, action) => {
  if (action.type === 'LOG_OUT') {
    state = initialState;
  }

  return appReducer(state, action);
};

export const setupStore = createStore(rootReducer);
export const persistor = persistStore(setupStore);
