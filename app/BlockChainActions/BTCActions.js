import axios from 'axios';
import {WalletConstants} from '../config/Wallet/WalletConstants';
import {authtokenbtc} from '@env';
import isEmpty from '../Global/Helper/isEmpty';
import {encryptVal} from '../Global/Helper/Encrypt';

export const getBTCBasedDetails = async data => {
  const {phrase} = data;
  const url = `${WalletConstants.btcApiUrl}/create-wallet`;
  const params = {
    authtoken: authtokenbtc,
    currency_name: 'Bitcoin',
    mnemonic: encryptVal(phrase),
  };

  try {
    let result = await axios({
      method: 'post',
      url: url,
      data: params,
    });

    console.log('result getBTCBasedDetails', result?.data?.result);
    return {btcResult: result?.data?.result, status: true};
  } catch (e) {
    console.log('e getBTCBasedDetails', e?.response);
    return {
      status: false,
      err: e?.toString(),
    };
  }
};

export const btcTransfer = async data => {
  // console.log(data, 'data+++++');
  const {amount, toAddress, fromAddress, privKey, fee, adminaddress} = data;
  const url = `${WalletConstants.btcApiUrl}/btcnode`;
  const params = {
    type: 'sendrawtransaction',
    authtoken: authtokenbtc,
    address: fromAddress,
    toaddress: toAddress,
    privatekey: encryptVal(privKey),
    amount: amount,
    fee,
    adminaddress,
  };
  // console.log(params, 'params');
  // return;
  try {
    let result = await axios({
      method: 'post',
      url: url,
      data: params,
    });

    console.log('result btcTransfer', result?.data);
    return {
      hash: result?.data?.hash,
      status: result?.data?.status,
      explorerURL: WalletConstants.BTC_EXPLORER,
      msg: !isEmpty(result?.data?.message)
        ? result?.data?.message
        : 'Transferred Successfully',
    };
  } catch (e) {
    console.log('e btcTransfer', e?.response?.data);
    return {
      hash: '',
      status: false,
      explorerURL: '',
      msg: 'Transaction Failed',
    };
  }
};

export async function getBTCBalance(address) {
  try {
    var url = 'https://blockchain.info/balance?active=' + address;
    const options = {
      url: url,
      method: 'get',
    };
    try {
      var response = await axios(options);
      var btcBal = 0;

      if (response) {
        var btcBal = response.data[address].final_balance;
        var btcBal = btcBal / 10 ** 8;
      }
      return btcBal;
    } catch (err) {
      return 0;
    }
  } catch (err) {
    return 0;
  }
}

export const getBTCHistory = async data => {
  const {address} = data;

  // console.log('getBTCHistory called', data);

  const url = `${WalletConstants.btcApiUrl}/transaction-list`;
  const params = {
    authtoken: authtokenbtc,
    address: address,
  };
  try {
    let result = await axios({
      method: 'post',
      url: url,
      data: params,
    });

    // console.log('result getBTCHistory', result?.data?.data);
    return {result: result?.data?.data, status: true};
  } catch (e) {
    console.log('e getBTCHistory', e?.response);
    return {
      status: false,
      err: e?.toString(),
    };
  }
};
