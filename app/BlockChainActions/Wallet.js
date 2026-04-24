import {ethers} from './QuickCryptoEthers';

import isEmpty from '../Global/Helper/isEmpty';
import Toast from 'react-native-simple-toast';
import {importWalletList, networkList, tokenList} from './WalletDatas';
import uuid from 'react-native-uuid';

import {getBalance} from './getBalance';

// import {updateCurrencyData} from '../FiatActions/CoinmarketCap';
import {
  EVMTYPES,
  getEvmBasedDetails,
  getEvmTokenInfoByContract,
  transferEvmCrypto,
  validateEvmAddress,
} from './EVMActions';
import {btcTransfer, getBTCBasedDetails} from './BTCActions';
import {updateCurrencyData} from '../api/Actions';
import {
  getTronBasedDetails,
  getTrxTokenInfoByContract,
  transferTrx,
  transferTrxToken,
  validateTrxAddress,
} from './TronActions';
import {selectedCurrencyList} from '../Redux/Actions/selectedcurrencyListAction';
import {decryptVal} from '../Global/Helper/Encrypt';

export const generatePhrase = async () => {
  try {
    const wallet = await ethers.Wallet.createRandom();
    return {
      phrase: wallet?.mnemonic?.phrase,
      status: true,
    };
  } catch (e) {
    console.log('e generatePhrase', e);
    return {
      phrase: '',
      status: false,
    };
  }
};

export const getWalletDetailsWithPhrase = async (
  phrase,
  tokenType,
  privateKey,
  fiatSymbol,
  walletName,
  evmType,
) => {
  console.log('evmType', evmType);
  try {
    let param = {
      phrase: phrase,
      privateKey: privateKey,
    };
    let result = {
      evmRes: '',
      evmAdd: '',
      trxRes: '',
      trxAdd: '',
    };

    if (!isEmpty(tokenType)) {
      //for singlecoin wallet
      const isEvm = EVMTYPES.includes(tokenType);
      if (isEvm) {
        const {evmResult, evmAddress} = await getEvmBasedDetails(param);
        result.evmRes = evmResult;
        result.evmAdd = evmAddress;
      }
      if (tokenType == 'TRC20') {
        const {trxResult, trxAddress} = await getTronBasedDetails(param);
        result.trxRes = trxResult;
        result.trxAdd = trxAddress;
      }
      if (tokenType == 'BTC') {
        const {btcResult} = await getBTCBasedDetails(param);
        result.btcRes = btcResult;
      }
    } else {
      //for multicoin wallet
      const {evmResult, evmAddress} = await getEvmBasedDetails(param);
      result.evmRes = evmResult;
      result.evmAdd = evmAddress;
      const {btcResult} = await getBTCBasedDetails(param);
      result.btcRes = btcResult;
      const {trxResult, trxAddress} = await getTronBasedDetails(param);
      result.trxRes = trxResult;
      result.trxAdd = trxAddress;
    }

    let data = [
      {
        _id: uuid.v4(),
        currencySymbol: 'ETH',
        currencyName: 'Ethereum',
        tokenType: 'ERC20',
        contractAddress: '',
        evmType: 'ETH',

        walletName: walletName,
        walletType: !isEmpty(tokenType) ? 'singlecoin' : 'multicoin',
        mnemonic: !isEmpty(phrase) ? phrase : '',
        walletaddress: !isEmpty(result.evmAdd)
          ? result.evmAdd
          : result.evmRes?.address,
        privKey: !isEmpty(result.evmAdd)
          ? privateKey
          : result.evmRes?.privateKey,
        path: !isEmpty(result.evmRes?.path) ? result.evmRes?.path : '',
        publicKey: !isEmpty(result.evmRes?.publicKey)
          ? result.evmRes?.publicKey
          : '',

        enabledStatus: true,
        isCustomToken: false,
        decimal: 18,
        balance: 0,
        accurateBal: 0,
        fiatVal: 0,
        change: 0,
        imgUrl: '',
        capId: 1027,
      },

      {
        _id: uuid.v4(),
        currencySymbol: 'BNB',
        currencyName: 'BNB Smart Chain',
        tokenType: 'BEP20',
        contractAddress: '',
        evmType: 'BNB',

        walletName: walletName,
        walletType: !isEmpty(tokenType) ? 'singlecoin' : 'multicoin',
        mnemonic: !isEmpty(phrase) ? phrase : '',
        walletaddress: !isEmpty(result.evmAdd)
          ? result.evmAdd
          : result.evmRes?.address,
        privKey: !isEmpty(result.evmAdd)
          ? privateKey
          : result.evmRes?.privateKey,
        path: !isEmpty(result.evmRes?.path) ? result.evmRes?.path : '',
        publicKey: !isEmpty(result.evmRes?.publicKey)
          ? result.evmRes?.publicKey
          : '',

        enabledStatus: true,
        isCustomToken: false,
        decimal: 18,
        balance: 0,
        accurateBal: 0,
        fiatVal: 0,
        change: 0,
        imgUrl: '',
        capId: 1839,
      },

      {
        _id: uuid.v4(),
        currencySymbol: 'BTC',
        currencyName: 'Bitcoin',
        tokenType: 'BTC',
        contractAddress: '',
        evmType: 'BTC',

        walletName: walletName,
        walletType: !isEmpty(tokenType) ? 'singlecoin' : 'multicoin',
        mnemonic: !isEmpty(phrase) ? phrase : '',
        walletaddress: result.btcRes?.walletaddress,
        privKey: decryptVal(result.btcRes?.privKey),
        path: decryptVal(result.btcRes?.path),
        publicKey: decryptVal(result.btcRes?.pubKey),

        enabledStatus: true,
        isCustomToken: false,
        decimal: 8,
        balance: 0,
        accurateBal: 0,
        fiatVal: 0,
        change: 0,
        imgUrl: '',
        capId: 1,
      },
      {
        _id: uuid.v4(),
        currencySymbol: 'FXST',
        currencyName: 'FX Stock Token',
        tokenType: 'BEP20',
        contractAddress: '0xA99600043E84181A9d4137aD1cefB8cfE9138674',
        evmType: 'FXST',

        walletName: walletName,
        walletType: !isEmpty(tokenType) ? 'singlecoin' : 'multicoin',
        mnemonic: !isEmpty(phrase) ? phrase : '',
        walletaddress: !isEmpty(result.evmAdd)
          ? result.evmAdd
          : result.evmRes?.address,
        privKey: !isEmpty(result.evmAdd)
          ? privateKey
          : result.evmRes?.privateKey,
        path: !isEmpty(result.evmRes?.path) ? result.evmRes?.path : '',
        publicKey: !isEmpty(result.evmRes?.publicKey)
          ? result.evmRes?.publicKey
          : '',

        enabledStatus: true,
        isCustomToken: false,
        decimal: 6,
        balance: 0,
        accurateBal: 0,
        fiatVal: 0,
        change: 0,
        imgUrl: '',
        capId: '21475',
      },
      {
        _id: uuid.v4(),
        currencySymbol: 'TRX',
        currencyName: 'Tron',
        tokenType: 'TRC20',
        contractAddress: '',
        evmType: '',

        walletName: walletName,
        walletType: !isEmpty(tokenType) ? 'singlecoin' : 'multicoin',
        mnemonic: !isEmpty(phrase) ? phrase : '',

        walletaddress: !isEmpty(result.trxAdd)
          ? result.trxAdd
          : result.trxRes?.address,
        privKey: !isEmpty(result.trxAdd)
          ? privateKey
          : result.trxRes?.privateKey,
        path: !isEmpty(result.trxRes?.path) ? result.trxRes?.path : '',
        publicKey: !isEmpty(result.trxRes?.publicKey)
          ? result.trxRes?.publicKey
          : '',

        enabledStatus: true,
        isCustomToken: false,
        decimal: 18,
        balance: 0,
        accurateBal: 0,
        fiatVal: 0,
        change: 0,
        imgUrl: '',
        capId: 1958,
      },
    ];

    const {res} = await fetchBalanceAndOtherDetails(
      !isEmpty(tokenType)
        ? data?.filter(
            obj => obj.tokenType === tokenType && obj.evmType === evmType,
          )
        : data,
      fiatSymbol,
    );
    return {
      data: res,
      status: true,
    };
  } catch (e) {
    console.log('e getWalletDetailsWithPhrase', e);
    Toast.show(e?.toString());
    return {
      err: 'Error while generating Wallet',
      status: false,
    };
  }
};

export const getCustomTokenNetworks = async () => {
  return {
    data: networkList,
    status: true,
  };
};

export const getTokenList = async () => {
  return {
    data: tokenList,
    networkList: networkList,
    status: true,
  };
};

export const getImportList = async () => {
  try {
    const {res} = await fetchImage(importWalletList);
    return {
      data: res,
      status: true,
    };
  } catch (e) {
    console.log('e getImportList', e);
    return {
      err: 'Error while generating Wallet',
      status: false,
    };
  }
};

export async function fetchBalanceAndOtherDetails(data, fiatSymbol) {
  console.log(data, 'fiatSymbol', fiatSymbol, 'search enable');
  const {currencyList = []} = await getFiatPriceandImage(data, fiatSymbol);
  for (let i = 0; i < currencyList.length; i++) {
    const {balance, accurateBal} = await getBalance(currencyList[i]);
    currencyList[i].balance = parseFloat(balance);
    currencyList[i].accurateBal = accurateBal;
  }
  return {res: currencyList};
}

async function getFiatPriceandImage(data, fiatSymbol) {
  try {
    let partDta = [];
    data?.map((item, index) => {
      partDta.push({
        capId: item?.capId,
        contractAddress: item?.contractAddress,
        currencySymbol: item?.currencySymbol,
        fiatVal: item?.fiatVal,
        imgUrl: item?.imgUrl,
      });
    });
    var params = {
      walletArr: partDta,
      fiatSymbol: fiatSymbol,
    };

    if (!isEmpty(params?.walletArr)) {
      const {currencyListRes = []} = await updateCurrencyData(params);

      for (var c = 0; c < data.length; c++) {
        data[c].imgUrl =
          currencyListRes[c]?.imgUrl == '' ? '' : currencyListRes[c]?.imgUrl;
        data[c].fiatVal = currencyListRes[c]?.fiatVal ?? data[c]?.fiatVal ?? 0;
      }

      console.log(data, 'data');
      return {
        currencyList: data,
      };
    } else {
      return {
        currencyList: [],
      };
    }
  } catch (err) {
    console.log(err, 'err on getFiatPriceandImage');
    return {
      currencyList: Array.isArray(data) ? data : [],
    };
  }
}

async function fetchImage(data) {
  var params = {
    walletArr: data,
    fiatSymbol: 'USD',
  };

  if (!isEmpty(params?.walletArr)) {
    const {currencyListRes} = await updateCurrencyData(params);

    return {res: currencyListRes};
  } else {
    return {res: []};
  }
}

export async function isValidAddress(address, tokenType) {
  const isEvm = EVMTYPES.includes(tokenType);
  try {
    if (isEvm) {
      const isValidChecksum = await validateEvmAddress(address);
      return isValidChecksum;
    }
    if (tokenType == 'TRC20') {
      const isValidChecksum = await validateTrxAddress(address);
      return isValidChecksum;
    }
  } catch (e) {
    console.log('isValidAddress e', e);
    return false;
  }
}

export async function getTokenInfo(params) {
  const {tokenType, privKey} = params;
  const isEvm = EVMTYPES.includes(tokenType);
  let name;
  let decimalVal;
  let symbol;
  let apistatus;
  let message;
  if (isEvm) {
    const {tokenName, decimal, tokenSymbol, status, msg} =
      await getEvmTokenInfoByContract(params);
    name = tokenName;
    decimalVal = decimal;
    symbol = tokenSymbol;
    apistatus = status;
    message = msg;
  }
  if (tokenType == 'TRC20') {
    const {tokenName, decimal, tokenSymbol, status, msg} =
      await getTrxTokenInfoByContract(params);
    name = tokenName;
    decimalVal = decimal;
    symbol = tokenSymbol;
    apistatus = status;
    message = msg;
  }
  if (apistatus) {
    return {
      tokenName: name,
      decimal: decimalVal,
      tokenSymbol: symbol,
      status: apistatus,
    };
  } else {
    return {
      status: false,
      msg: message,
    };
  }
}

export async function transferCrypto(params, currencyDetails) {
  const {tokenType, contractAddress} = params;

  const isEvm = EVMTYPES.includes(tokenType);
  if (isEvm) {
    const {hash, status, msg, explorerURL} = await transferEvmCrypto(
      params,
      currencyDetails,
    );
    return {
      hash: hash,
      status: status,
      msg: msg,
      explorerURL: explorerURL,
    };
  }

  if (tokenType == 'TRC20') {
    const {hash, status, msg, explorerURL} = isEmpty(contractAddress)
      ? await transferTrx(params, currencyDetails)
      : await transferTrxToken(params, currencyDetails);
    return {
      hash: hash,
      status: status,
      msg: msg,
      explorerURL: explorerURL,
    };
  }
}

export async function transferBTC(params) {
  const {hash, status, msg, explorerURL} = await btcTransfer(params);
  return {
    hash: hash,
    status: status,
    msg: msg,
    explorerURL: explorerURL,
  };
}
