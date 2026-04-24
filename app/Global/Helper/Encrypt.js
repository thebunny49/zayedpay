import CryptoJS from 'react-native-crypto-js';
import {WalletConstants} from '../../config/Wallet/WalletConstants';

export const encryptVal = encryptValue => {
  try {
    let encrypttext = CryptoJS.AES.encrypt(
      encryptValue,
      WalletConstants.cyptosecretkey,
    ).toString();
    return encrypttext;
  } catch (err) {
    console.log('=====encryptVal======', err);
  }
};

export const decryptVal = encryptValue => {
  try {
    if (!encryptValue) {
      return '';
    }
    let decryptedVal = CryptoJS.AES.decrypt(
      encryptValue,
      WalletConstants.cyptosecretkey,
    );
    let decryptedData = decryptedVal.toString(CryptoJS.enc.Utf8);
    return decryptedData;
  } catch (err) {
    console.log('=====decryptVal======', err);
  }
};
