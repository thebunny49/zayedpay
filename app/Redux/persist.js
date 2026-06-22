import EncryptedStorage from 'react-native-encrypted-storage';
const persistWallet = {
  key: 'wallet',
  storage: EncryptedStorage,
};
const persistWalletIndex = {
  key: 'walletIndex',
  storage: EncryptedStorage,
};
const persistDefaultFiat = {
  key: 'defaultFiat',
  storage: EncryptedStorage,
};
const persistPasscode = {
  key: 'passcode',
  storage: EncryptedStorage,
};
const persistBiometric = {
  key: 'biometric',
  storage: EncryptedStorage,
};
const persistSecurityTimer = {
  key: 'securityTimer',
  storage: EncryptedStorage,
};
const persistNotification = {
  key: 'notification',
  storage: EncryptedStorage,
};
const persistPasscodeWrongAttempt = {
  key: 'passcodeWrongAttempt',
  storage: EncryptedStorage,
};
const persistSelectedCurrencyList = {
  key: 'selectedCurrencyList',
  storage: EncryptedStorage,
};
const persistTokenSearchHistory = {
  key: 'tokenSearchHistory',
  storage: EncryptedStorage,
};
const persistAppCache = {
  key: 'appCache',
  storage: EncryptedStorage,
  whitelist: ['walletActivity'],
};

export {
  persistWallet,
  persistWalletIndex,
  persistDefaultFiat,
  persistPasscode,
  persistBiometric,
  persistSecurityTimer,
  persistNotification,
  persistPasscodeWrongAttempt,
  persistSelectedCurrencyList,
  persistTokenSearchHistory,
  persistAppCache,
};
