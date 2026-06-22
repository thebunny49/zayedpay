import {WalletConstants} from '../config/Wallet/WalletConstants';
import {convert} from '../Global/Helper/convert';
import isEmpty from '../Global/Helper/isEmpty';
import TronWeb from 'tronweb';
import axios from 'axios';
import {getBalance} from './getBalance';

function normalizeTronPrivateKey(privateKey) {
  const raw = String(privateKey || '').trim();
  if (!raw) {
    return '';
  }
  return raw.startsWith('0x') ? raw.slice(2) : raw;
}

function getTronRpcCandidates() {
  const defaults = [
    WalletConstants.TRX_RPC,
    'https://tron-rpc.publicnode.com',
    'https://rpc.ankr.com/http/tron',
  ];
  const seen = new Set();
  return defaults.filter(url => {
    const key = String(url || '').trim();
    if (!key || seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const KNOWN_TRC20_TOKENS = {
  tr7nhqjekqxgtci8q8zy4pl8otszgjlj6t: {
    tokenName: 'Tether USDT',
    tokenSymbol: 'USDT',
    decimal: 6,
  },
};

function getKnownTrc20TokenMeta(contractAddress) {
  const key = String(contractAddress || '').trim().toLowerCase();
  return KNOWN_TRC20_TOKENS[key] || null;
}

function buildTokenMetaResult(name, symbol, decimals) {
  const decimalVal = Number(decimals);
  if (!name || !symbol || !Number.isFinite(decimalVal)) {
    return null;
  }
  let normalizedName = String(name);
  const normalizedSymbol = String(symbol).toUpperCase();
  if (normalizedSymbol === 'USDT' && normalizedName.trim().toUpperCase() === 'TETHER USD') {
    normalizedName = 'Tether USDT';
  }
  return {
    tokenName: normalizedName,
    tokenSymbol: String(symbol),
    decimal: decimalVal,
    status: true,
  };
}

function extractTronscanTokenMeta(payload) {
  const topRows = payload?.trc20_tokens;
  const row = Array.isArray(topRows) && topRows.length > 0 ? topRows[0] : payload;
  if (!row || typeof row !== 'object') {
    return null;
  }

  return (
    buildTokenMetaResult(row?.tokenName, row?.tokenAbbr, row?.tokenDecimal) ||
    buildTokenMetaResult(row?.name, row?.symbol, row?.decimals) ||
    buildTokenMetaResult(row?.name, row?.abbr, row?.precision)
  );
}

async function fetchTrc20MetaFromPublicApis(contractAddress) {
  const address = String(contractAddress || '').trim();
  if (!address) {
    return null;
  }

  const urls = [
    `https://apilist.tronscanapi.com/api/token_trc20?contract=${address}`,
    `https://apilist.tronscan.org/api/token_trc20?contract=${address}`,
  ];

  for (let i = 0; i < urls.length; i++) {
    try {
      const res = await axios.get(urls[i], {timeout: 5000});
      const meta = extractTronscanTokenMeta(res?.data);
      if (meta) {
        return meta;
      }
    } catch (e) {}
  }
  return null;
}

export async function getTronBasedDetails(params) {
  const {phrase, privateKey} = params;
  let address;
  let result;

  try {
    if (!isEmpty(privateKey)) {
      let tronWeb = new TronWeb({
        fullNode: WalletConstants.TRX_RPC,
        solidityNode: WalletConstants.TRX_RPC,
        eventServer: WalletConstants.TRX_RPC,
      });
      address = await tronWeb.address.fromPrivateKey(privateKey);
    } else {
      let tronWeb = new TronWeb({
        fullNode: WalletConstants.TRX_RPC,
        solidityNode: WalletConstants.TRX_RPC,
        eventServer: WalletConstants.TRX_RPC,
      });
      let wallet = await tronWeb.fromMnemonic(phrase);
      // Some tronweb versions already return key without 0x prefix.
      wallet.privateKey = normalizeTronPrivateKey(wallet?.privateKey);
      result = wallet;
    }
    return {
      trxResult: result,
      trxAddress: address,
    };
  } catch (e) {
    console.log('getTronBasedDetails e', e);
  }
}

export const getTrxTokenInfoByContract = async params => {
  const {contractAddress} = params;
  const normalizedAddress = String(contractAddress || '').trim();
  const rpcList = getTronRpcCandidates();
  let lastErr = null;
  const knownMeta = getKnownTrc20TokenMeta(normalizedAddress);

  if (!normalizedAddress) {
    return {
      status: false,
      msg: 'Invalid Contract Address. Check your network type.',
    };
  }

  // Common TRC20 contracts (ex: USDT) should still autofill even when RPC is rate-limited/blocked.
  if (knownMeta) {
    return {
      ...knownMeta,
      status: true,
    };
  }

  for (let i = 0; i < rpcList.length; i++) {
    const rpcUrl = rpcList[i];
    let tronWeb = new TronWeb({
      fullNode: rpcUrl,
      solidityNode: rpcUrl,
      eventServer: rpcUrl,
    });

    // Handle transient TronGrid throttling (429) with short backoff.
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const contract = await tronWeb.contract().at(normalizedAddress);
        let name = await contract.name().call();
        let symbol = await contract.symbol().call();
        let decimals = await contract.decimals().call();
        return {
          tokenName: name,
          decimal: parseInt(decimals),
          tokenSymbol: symbol,
          status: true,
        };
      } catch (e) {
        lastErr = e;
        const statusCode = e?.response?.status;
        const isRateLimited = statusCode === 429;
        const canRetryThisRpc = isRateLimited && attempt === 0;
        if (canRetryThisRpc) {
          await sleep(350);
          continue;
        }
        break;
      }
    }
  }

  // RPCs may return 403/429 in some regions; fallback to public token metadata APIs.
  const publicMeta = await fetchTrc20MetaFromPublicApis(normalizedAddress);
  if (publicMeta) {
    return publicMeta;
  }

  console.log('getTrxTokenInfoByContract e', lastErr);
  const isRateLimited = lastErr?.response?.status === 429;
  const isForbidden = lastErr?.response?.status === 403;
  return {
    status: false,
    msg:
      isRateLimited || isForbidden
        ? 'TRON RPC temporarily unavailable. Please retry in a few seconds.'
        : 'Invalid Contract Address. Check your network type.',
  };
};

export async function validateTrxAddress(address) {
  const tronWeb = new TronWeb({
    fullNode: WalletConstants.TRX_RPC,
    solidityNode: WalletConstants.TRX_RPC,
    eventServer: WalletConstants.TRX_RPC,
  });
  const isValidChecksum = tronWeb.isAddress(address);
  return isValidChecksum;
}

export const transferTrx = async (params, currencyDetails) => {
  // console.log(currencyDetails, 'currencyDetails', params, 'params');
  const {privKey, amount, toAddress} = params;
  const tronWeb = new TronWeb({
    fullNode: WalletConstants.TRX_RPC,
    solidityNode: WalletConstants.TRX_RPC,
    eventServer: WalletConstants.TRX_RPC,
    privateKey: privKey,
  });

  // Convert the amount to SUN (1 TRX = 1,000,000 SUN)
  let amountSUN = tronWeb.toSun(amount);
  amountSUN = await convert(amountSUN);

  const {accurateBal} = await getBalance(currencyDetails);

  if (
    parseFloat(amount) >=
    parseFloat(accurateBal?.toString().match(/^-?\d+(?:\.\d{0,8})?/)[0])
  ) {
    console.log('max balance logic called');
    amountSUN = accurateBal;
  } else {
  }

  try {
    const tx = await tronWeb.transactionBuilder.sendTrx(
      toAddress,
      amountSUN?.toString(),
    );
    // Sign the transaction with the private key
    const signedTransaction = await tronWeb.trx.sign(
      tx,
      tronWeb.defaultPrivateKey,
    );

    // return;
    try {
      if (amountSUN > 0) {
        // Broadcast the signed transaction
        const txRes = await tronWeb.trx.sendRawTransaction(signedTransaction);
        console.log('Transaction sent successfully:', txRes);

        if (!isEmpty(txRes?.code) && txRes?.code == 'CONTRACT_VALIDATE_ERROR') {
          return {
            hash: '',
            status: false,
            msg: 'Insufficient Gas fee', // Contract validation error. Please check your transaction and account balance.
            explorerURL: '',
          };
        } else {
          return {
            hash: txRes?.txid,
            status: true,
            msg: 'Transferred Successfully',
            explorerURL: WalletConstants.TRX_EXPLORER,
          };
        }
      } else {
        return {
          hash: '',
          status: false,
          msg: 'Transferred Failed',
        };
      }
    } catch (e) {
      console.log('sendTrx sendRawTransaction e', e);
      return {
        hash: '',
        status: false,
        msg: e?.toString(),
        explorerURL: '',
      };
    }
  } catch (e) {
    console.log('sendTrx e', e);
    return {
      hash: '',
      status: false,
      msg: e?.toString(),
      explorerURL: '',
    };
  }
};

export const transferTrxToken = async (params, currencyDetails) => {
  const {privKey, amount, toAddress, decimal, contractAddress} = params;
  const tronWeb = new TronWeb({
    fullNode: WalletConstants.TRX_RPC,
    solidityNode: WalletConstants.TRX_RPC,
    eventServer: WalletConstants.TRX_RPC,
    privateKey: privKey,
  });

  let amtToSend = await convert(amount);

  try {
    if (decimal == 6) {
      amtToSend = parseFloat(
        amtToSend?.toString().match(/^-?\d+(?:\.\d{0,6})?/)[0],
      );
    } else if (decimal == 8) {
      amtToSend = parseFloat(
        amtToSend?.toString().match(/^-?\d+(?:\.\d{0,8})?/)[0],
      );
    } else if (decimal == 18) {
      amtToSend = parseFloat(
        amtToSend?.toString().match(/^-?\d+(?:\.\d{0,18})?/)[0],
      );
    }

    console.log('amtToSend++1', amtToSend);
  } catch (e) {
    console.log('e on decimalCount', e);
  }

  let amountWithDecimals = amtToSend * Math.pow(10, decimal);
  amountWithDecimals = await convert(amountWithDecimals);

  const {accurateBal} = await getBalance(currencyDetails);

  if (
    parseFloat(amount) >=
    parseFloat(accurateBal?.toString().match(/^-?\d+(?:\.\d{0,8})?/)[0])
  ) {
    console.log('max balance logic called');
    amountWithDecimals = accurateBal;
  }
  try {
    const contract = await tronWeb.contract().at(contractAddress);
    if (amountWithDecimals > 0) {
      console.log('if comes', amountWithDecimals);
      const txRes = await contract
        .transfer(toAddress, amountWithDecimals?.toString())
        .send();
      console.log('Transaction sent successfully:', txRes);

      if (!isEmpty(txRes?.code) && txRes?.code == 'CONTRACT_VALIDATE_ERROR') {
        return {
          hash: '',
          status: false,
          msg: 'Contract validation error. Please check your transaction and account balance.',
          explorerURL: '',
        };
      } else {
        return {
          hash: txRes,
          status: true,
          msg: 'Transferred Successfully',
          explorerURL: WalletConstants.TRX_EXPLORER,
        };
      }
    } else {
      return {
        hash: '',
        status: false,
        msg: 'Insufficient funds for gas price.',
      };
    }
  } catch (e) {
    console.log(
      'sendTrxToken sendRawTransaction e',
      e?.message?.includes('Contract validate error'),
    );
    return {
      hash: '',
      status: false,
      msg: e?.message?.includes('Contract validate error')
        ? 'Insufficient funds for gas price.'
        : e?.toString(),
      explorerURL: '',
    };
  }
};

export const getTransactionTrxType = async (
  data,
  tokenType,
  address,
  contractAddress,
) => {
  const tronWeb = new TronWeb({
    fullNode: WalletConstants.TRX_RPC,
    solidityNode: WalletConstants.TRX_RPC,
    eventServer: WalletConstants.TRX_RPC,
  });

  if (isEmpty(contractAddress)) {
    try {
      for (let i = 0; i < data.length; i++) {
        data[i].explorerURL = WalletConstants.TRX_EXPLORER;
        data[i].value = tronWeb.fromSun(
          data[i].raw_data?.contract[0]?.parameter?.value?.amount,
        );
        let toAddressVal = tronWeb.address.fromHex(
          '41' +
            data[
              i
            ].raw_data?.contract[0]?.parameter?.value?.to_address?.substring(2),
        );
        data[i].to = toAddressVal;

        let fromAddressVal = tronWeb.address.fromHex(
          '41' +
            data[
              i
            ].raw_data?.contract[0]?.parameter?.value?.owner_address?.substring(
              2,
            ),
        );

        data[i].from = fromAddressVal;
        data[i].timeStamp = data[i].block_timestamp;
        data[i].hash = data[i].txID;

        if (data[i].from.toLowerCase() === address.toLowerCase()) {
          data[i].procesType = 'Send';
        } else if (data[i].to.toLowerCase() === address.toLowerCase()) {
          data[i].procesType = 'Receive';
        } else {
          data[i].procesType = 'Other Transactions';
        }
      }
      return {
        result: data?.reverse(),
        status: true,
      };
    } catch (e) {
      console.log('e getTransaction', e);
      return {
        result: [],
        status: false,
      };
    }
  } else {
    try {
      for (let i = 0; i < data.length; i++) {
        data[i].explorerURL = WalletConstants.TRX_EXPLORER;
        data[i].timeStamp = data[i].block_timestamp;
        data[i].hash = data[i].transaction_id;

        let amountWithDecimals =
          data[i].value / Math.pow(10, data[i].token_info.decimals);
        amountWithDecimals = await convert(amountWithDecimals);
        data[i].value = amountWithDecimals;

        console.log(
          'data[i].value',
          data[i].value,
          data[i].token_info.decimals,
        );
        if (data[i].from.toLowerCase() === address.toLowerCase()) {
          data[i].procesType = 'Send';
        } else if (data[i].to.toLowerCase() === address.toLowerCase()) {
          data[i].procesType = 'Receive';
        } else {
          data[i].procesType = 'Other Transactions';
        }
      }
      return {
        result: data?.reverse(),
        status: true,
      };
    } catch (e) {
      console.log('e getTransaction', e);
      return {
        result: [],
        status: false,
      };
    }
  }
};

export const getPriceTrx = async () => {
  try {
    const url = 'https://api.trongrid.io/jsonrpc';
    const data = {
      jsonrpc: '2.0',
      id: 1,
      method: 'eth_gasPrice',
      params: [],
    };
    const res = await axios.post(url, data, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    let gasPrice = res.data.result;
    gasPrice = parseInt(gasPrice, 16);
    gasPrice = gasPrice / 1e9;

    gasPrice = await convert(gasPrice);
    console.log('Estimated gas price:', gasPrice);
    return {fee: gasPrice};
  } catch (e) {
    console.error('Error getPriceTrx:', e);
    return {fee: 0};
  }
};

export const getEstimateGas = async params => {
  let {fromAddress, toAddress, gasPrice, data, amount} = params;
  try {
    const url = 'https://api.trongrid.io/jsonrpc';
    const values = {
      jsonrpc: '2.0',
      id: 1,
      method: 'eth_estimateGas',
      params: [
        {
          from: fromAddress,
          to: toAddress,
          gas: '0x01',
          gasPrice: gasPrice,
          value: amount,
          data: data,
        },
      ],
    };
    const res = await axios.post(url, values, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('res', res);

    return {fee: res};
  } catch (e) {
    console.error('Error getPriceTrx:', e);
    return {fee: 0};
  }
};
