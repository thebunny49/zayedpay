import {ethers} from './QuickCryptoEthers';
import axios from 'axios';
import {WalletConstants} from '../config/Wallet/WalletConstants';
import isEmpty from '../Global/Helper/isEmpty';
import BEP20 from './ABI/BEP20.json';
import {BigNumber} from '@ethersproject/bignumber';
import {getBalance} from './getBalance';
import {getTransactionTrxType} from './TronActions';
import {convert} from '../Global/Helper/convert';
import {getCustomNetworks} from './NetworkStore';

export const EVMTYPES = ['ERC20', 'BEP20'];

export async function getEvmBasedDetails(params) {
  const {phrase, privateKey} = params;
  let address;
  let result;
  if (!isEmpty(privateKey)) {
    let resWithPrivKey = new ethers.Wallet(privateKey);
    address = resWithPrivKey?.address;
  } else {
    result = await ethers.Wallet.fromPhrase(phrase);
  }
  return {
    evmResult: result,
    evmAddress: address,
  };
}

export async function validateEvmAddress(address) {
  const isValidChecksum = ethers.isAddress(address);
  return isValidChecksum;
}

export async function getEvmRpcURls(params) {
  const {tokenType, evmType, currencyName, customNetworks: customNetworksOverride} =
    params;
  console.log(tokenType, 'tokenType++++++++++getEvmRpcURls');
  let rpcUrl;
  let curApiUrl;
  let tokenApiUrl;
  let explorerURL;

  const evmKey = (evmType || '').toString().toUpperCase();
  const nameKey = (currencyName || '').toString().toLowerCase();

  // Many chains use tokenType "ERC20" in the app; pick RPC by chain identity first.
  const isPolygonLike =
    evmKey === 'MATIC' ||
    evmKey === 'POLYGON' ||
    nameKey.includes('polygon');
  const isAvaxLike =
    evmKey === 'AVAX' ||
    evmKey === 'AVAXC' ||
    nameKey.includes('avalanche');
  const isBscLike =
    tokenType === 'BEP20' ||
    evmKey === 'BNB' ||
    evmKey === 'BSC' ||
    nameKey.includes('bnb smart') ||
    nameKey.includes('smart chain');
  const isEthLike =
    evmKey === 'ETH' ||
    nameKey === 'ethereum' ||
    (tokenType === 'ERC20' && !isPolygonLike && !isAvaxLike && !isBscLike);

  if (isBscLike) {
    console.log('called beb20   +++++++++++123');
    rpcUrl = WalletConstants.BNB_RPC;
    curApiUrl = WalletConstants.BSCSCAN_API;
    tokenApiUrl = WalletConstants.BSCSCAN_API_TOKEN;
    explorerURL = WalletConstants.BSC_EXPLORER;
  } else if (isPolygonLike) {
    rpcUrl = WalletConstants.MATIC_RPC;
    curApiUrl = WalletConstants.MATIC_API;
    tokenApiUrl = WalletConstants.MATIC_API_TOKEN;
    explorerURL = WalletConstants.MATIC_EXPLORER;
  } else if (isAvaxLike) {
    rpcUrl = WalletConstants.AVAX_RPC;
    curApiUrl = WalletConstants.AVAX_API;
    tokenApiUrl = WalletConstants.AVAX_API_TOKEN;
    explorerURL = WalletConstants.AVAX_EXPLORER;
  } else if (tokenType === 'ERC20' || isEthLike) {
    console.log('called erc20');
    rpcUrl = WalletConstants.ETH_RPC;
    curApiUrl = WalletConstants.ETHERSCAN_API;
    tokenApiUrl = WalletConstants.ETHERSCAN_API_TOKEN;
    explorerURL = WalletConstants.ETH_EXPLORER;
  }
  try {
    const customNetworks =
      customNetworksOverride ?? (await getCustomNetworks());
    // Prefer an exact match on both fields when possible (avoids wrong RPC from loose OR).
    let customConfig = customNetworks?.find(
      item =>
        !isEmpty(evmType) &&
        !isEmpty(currencyName) &&
        item?.evmType === evmType &&
        item?.currencyName === currencyName,
    );
    if (!customConfig) {
      customConfig = customNetworks?.find(
        item =>
          (!isEmpty(evmType) && item?.evmType === evmType) ||
          (!isEmpty(currencyName) && item?.currencyName === currencyName),
      );
    }
    if (customConfig?.rpcUrl) {
      rpcUrl = customConfig?.rpcUrl;
    }
    if (customConfig?.curApiUrl) {
      curApiUrl = customConfig?.curApiUrl;
    }
    if (customConfig?.tokenApiUrl) {
      tokenApiUrl = customConfig?.tokenApiUrl;
    }
    if (customConfig?.explorerURL) {
      explorerURL = customConfig?.explorerURL;
    }
  } catch (e) {
    console.log('e getEvmRpcURls custom config', e);
  }
  return {
    rpcUrl: rpcUrl,
    curApiUrl: curApiUrl,
    tokenApiUrl: tokenApiUrl,
    explorerURL: explorerURL,
  };
}

export async function getMaxGasFee(params) {
  const {rpcUrl} = await getEvmRpcURls(params);

  const provider = new ethers.JsonRpcProvider(rpcUrl);

  const wallet = new ethers.Wallet(params?.privKey, provider);

  try {
    amount = parseFloat(params?.amount).toFixed(18);

    let balanceBN = Number(ethers.parseEther(amount))?.toString();

    const tx = {
      to: params?.toAddress,
      value: balanceBN,
    };

    let gasPrice;
    let gasLimit;
    try {
      gasPrice = await provider.send('eth_gasPrice', []);
      gasPrice = parseInt(gasPrice);
      gasPrice = ethers.formatUnits(gasPrice, 'gwei');
      gasPrice = ethers.parseUnits(gasPrice?.toString(), 'gwei');
      gasPrice = Number(gasPrice);
      console.log('gasPrice value', gasPrice);
    } catch (e) {
      console.log('e gasprice', e);
    }
    try {
      gasLimit = await wallet?.estimateGas(tx);
      gasLimit = Number(gasLimit);
      console.log('gasLimit value', gasLimit);
    } catch (e) {
      console.log('e gasLimit', e?.Error);
    }

    return {
      gasLimit: gasLimit,
      gasPrice: gasPrice,
      status: true,
    };
  } catch (e) {
    console.log('Error estimating gas limit:', e);
    return {
      status: false,
      msg: e?.toString(),
    };
  }
}

export async function transferEvmCrypto(params, currencyDetails) {
  const {
    toAddress,
    amount,
    privKey,
    fromAddress,
    contractAddress,
    decimal,
    balance,
    walletAddress,
    fromDecimal,
  } = params;

  try {
    let tokenContract;
    const {rpcUrl, explorerURL} = await getEvmRpcURls(params);
    const provider = new ethers.JsonRpcProvider(rpcUrl);

    const wallet = new ethers.Wallet(privKey, provider);

    tokenContract = !isEmpty(contractAddress)
      ? new ethers.Contract(contractAddress, BEP20, wallet)
      : '';

    let param = {
      provider: provider,
      wallet: wallet,
      toAddress: toAddress,
      amount: amount,
      privKey: privKey,
      fromAddress: fromAddress,
      contractAddress: contractAddress,
      tokenContract: tokenContract,
      decimal: decimal,
      balance: balance,
      walletAddress: walletAddress,
      fromDecimal: fromDecimal,
    };

    const {status, hash, msg} = !isEmpty(contractAddress)
      ? await ethTokenTransfer(param, currencyDetails)
      : await ethTransfer(param, currencyDetails);

    if (status) {
      return {
        hash: hash,
        status: status,
        explorerURL: explorerURL,
        msg: 'Transferred Successfully',
      };
    } else {
      return {
        hash: '',
        status: status,
        explorerURL: '',
        msg: msg,
      };
    }
  } catch (e) {
    console.log('transferEvmCrypto123 e', e);
    return {
      hash: '',
      status: false,
      explorerURL: '',
      msg: e?.toString(),
    };
  }
}

export async function getGasFees(
  provider,
  wallet,
  toAddress,
  amount,
  fromAddress,
  currencyDetails,
  walletAddress,
  fromDecimal,
) {
  try {
    amount = parseFloat(amount).toFixed(fromDecimal);
    const {accurateBal} = await getBalance(currencyDetails);

    let balanceBN = Number(ethers.parseEther(amount))?.toString();
    if (
      parseFloat(amount) >=
      parseFloat(accurateBal?.toString().match(/^-?\d+(?:\.\d{0,8})?/)[0])
    ) {
      console.log('max balance logic called');
      balanceBN = Number(
        ethers.parseEther(accurateBal?.toString()),
      )?.toString();
    }

    if (isEmpty(currencyDetails?.contractAddress)) {
      var tx = {
        to: toAddress,
        value: balanceBN,
      };
    } else {
      var tx = {
        to: toAddress,
        value: 0,
      };
    }

    let gasPrice;
    let gasLimit;
    let nonce;
    try {
      gasPrice = await provider.send('eth_gasPrice', []);
      gasPrice = parseInt(gasPrice);
      gasPrice = ethers.formatUnits(gasPrice, 'gwei');
      gasPrice = ethers.parseUnits(gasPrice?.toString(), 'gwei');
      gasPrice = Number(gasPrice);
      console.log('gasPrice value', gasPrice);
    } catch (e) {
      console.log('e gasprice', e);
    }
    try {
      gasLimit = await wallet.estimateGas(tx);
      gasLimit = Number(gasLimit) + 30000;
      console.log('gasLimit valuevvvv', gasLimit);
    } catch (e) {
      console.log('e gasLimit', e);
    }

    try {
      nonce = await provider.getTransactionCount(walletAddress, 'pending');
      console.log('nonce value', nonce);
    } catch (e) {
      console.log('e nonce', e);
    }

    return {
      gasLimit: gasLimit,
      gasPrice: gasPrice,
      nonce: nonce,
      status: true,
    };
  } catch (e) {
    console.log('Error estimating gas limit:', e);
    return {
      status: false,
      msg: e?.toString(),
    };
  }
}

export async function ethTransfer(params, currencyDetails) {
  let {
    provider,
    wallet,
    toAddress,
    amount,
    fromAddress,
    balance,
    walletAddress,
    decimal,
  } = params;
  let amount1 = parseFloat(amount).toFixed(decimal);

  const {gasLimit, gasPrice, nonce, status, msg} = await getGasFees(
    provider,
    wallet,
    toAddress,
    amount1,
    fromAddress,
    currencyDetails,
    walletAddress,
  );

  if (status) {
    // Convert balance to BigNumber to handle large numbers

    let balanceBN = BigNumber.from(
      Number(ethers.parseEther(amount1))?.toString(),
    );
    const gasPriceBN = BigNumber.from(gasPrice);
    const gasLimitBN = BigNumber.from(gasLimit);
    const gasCostBN = gasPriceBN.mul(gasLimitBN);
    let amountToSend = balanceBN;
    console.log(gasCostBN, 'gasCostBN');
    const {accurateBal} = await getBalance(currencyDetails);

    if (
      parseFloat(amount1) >=
      parseFloat(accurateBal?.toString().match(/^-?\d+(?:\.\d{0,8})?/)[0])
    ) {
      balanceBN = BigNumber.from(
        Number(ethers.parseEther(accurateBal?.toString()))?.toString(),
      );
      amountToSend = balanceBN.sub(gasCostBN);
    }

    const tx = {
      to: toAddress,
      value: amountToSend?.toString(),
      gasLimit: gasLimit,
      gasPrice: gasPrice,
      nonce: nonce,
    };

    try {
      if (amountToSend > 0) {
        const res = await wallet.sendTransaction(tx);
        console.log('ETH Transaction Hash:', res?.hash);
        return {
          hash: res?.hash,
          status: true,
        };
      } else {
        return {
          hash: '',
          status: false,
          msg: 'Insufficient funds for gas price.',
        };
      }
    } catch (e) {
      console.log('ethTransfer e', e);
      let emsg = e?.toString();
      var pos = emsg.search('insufficient');
      var errMsg = pos >= 0 ? 'Insufficient gas fee' : 'Please tra gain later';
      return {
        hash: '',
        status: false,
        msg: errMsg,
      };
    }
  } else {
    return {
      hash: '',
      status: false,
      msg: msg?.toString(),
    };
  }
}

export async function ethTokenTransfer(params, currencyDetails) {
  let {
    provider,
    wallet,
    toAddress,
    amount,
    fromAddress,
    decimal,
    tokenContract,
    balance,
    walletAddress,
    fromDecimal,
  } = params;
  let {gasLimit, gasPrice, nonce, status, msg} = await getGasFees(
    provider,
    wallet,
    toAddress,
    amount,
    fromAddress,
    currencyDetails,
    walletAddress,
    fromDecimal,
  );

  let amount1 = parseFloat(amount).toFixed(fromDecimal);
  if (status) {
    var amt = amount1 * 10 ** fromDecimal;
    let amountToSend = await convert(amt);
    const tx = {
      to: toAddress,
      value: amountToSend?.toString(),
      gasPrice: gasPrice,
      nonce: nonce,
    };

    const {accurateBal, balanceOf} = await getBalance(currencyDetails);
    if (parseFloat(amt) == parseFloat(balanceOf)) {
      amountToSend = balanceOf;
    }

    try {
      if (parseFloat(amountToSend) > 0) {
        const res = await tokenContract.transfer(tx?.to, tx.value);
        console.log('ETH Transaction Hash:', res?.hash);
        return {
          hash: res?.hash,
          status: true,
        };
      } else {
        return {
          hash: '',
          status: false,
          msg: 'Insufficient funds for gas price.',
        };
      }
    } catch (e) {
      console.log('ethTokenTransfer e', e);
      let emsg = e?.toString();
      var pos = emsg.search('insufficient');
      console.log(pos, 'pos+++');
      var errMsg = pos >= 0 ? 'Insufficient gas fee' : 'Please try again later';
      return {
        hash: '',
        status: false,
        msg: errMsg,
      };
    }
  } else {
    return {
      hash: '',
      status: false,
      msg: msg?.toString(),
    };
  }
}

function getTxsApiKeys(isEvmType) {
  switch (isEvmType) {
    case 'ETH':
      return WalletConstants.etherscankey || '';
    case 'BNB':
      return WalletConstants.bscscankey || '';
    default:
      return '';
  }
}
export async function getWalletTransactions(params) {
  const {address, tokenType, contractAddress, currencyName, evmType, decimal} =
    params;
  const isEvm = EVMTYPES.includes(tokenType);
  //evm based history
  if (isEvm) {
    try {
      const {curApiUrl, tokenApiUrl} = await getEvmRpcURls(params);
      let url;
      const apiKey = getTxsApiKeys(evmType);
      const apiKeyQuery = !isEmpty(apiKey) ? `&apikey=${apiKey}` : '';
      if (evmType == 'ETH' || evmType == 'BNB') {
        if (isEmpty(contractAddress)) {
          url = curApiUrl + `${address}${apiKeyQuery}`;
        } else {
          url = tokenApiUrl + `${contractAddress}&address=${address}${apiKeyQuery}`;
        }
      } else {
        url = isEmpty(contractAddress)
          ? curApiUrl + `${address}`
          : tokenApiUrl + `${contractAddress}&address=${address}`;
      }
      let res = await axios.get(url);
      let data = res?.data?.result;
      if (!Array.isArray(data) && !isEmpty(apiKeyQuery)) {
        // Some testnet explorer endpoints fail on invalid/missing API keys.
        const fallbackUrl = isEmpty(contractAddress)
          ? curApiUrl + `${address}`
          : tokenApiUrl + `${contractAddress}&address=${address}`;
        res = await axios.get(fallbackUrl);
        data = res?.data?.result;
      }
      if (!Array.isArray(data)) {
        data = [];
      }

      const {result, status} = await getTransactionType(
        data,
        tokenType,
        address,
        currencyName,
        evmType,
        decimal,
        contractAddress,
      );

      return {
        result: result,
        status: status,
      };
    } catch (e) {
      console.log('e getWalletTransactions ERC20', e);
      return {
        result: [],
        status: false,
      };
    }
  }
  //tron history
  if (tokenType == 'TRC20') {
    try {
      const url = isEmpty(contractAddress)
        ? WalletConstants.TRXSCAN_API + `${address}/transactions`
        : WalletConstants.TRXSCAN_API +
          `${address}/transactions/trc20?limit=20&contract_address=${contractAddress}`;

      const res = await axios.get(url);

      let data = res?.data?.data?.reverse();

      const {result, status} = await getTransactionTrxType(
        data,
        tokenType,
        address,
        contractAddress,
      );

      return {
        result: result,
        status: status,
      };
    } catch (e) {
      console.log('e getWalletTransactions TRC20', e);
      return {
        result: [],
        status: false,
      };
    }
  }
}

export const getTransactionType = async (
  data,
  tokenType,
  address,
  currencyName,
  evmType,
  decimal,
  contractAddress,
) => {
  let params = {
    tokenType: tokenType,
    currencyName: currencyName,
    evmType: evmType,
  };
  console.log(params, 'params+++++++ trasaction type');
  const {rpcUrl, explorerURL} = await getEvmRpcURls(params);
  console.log(explorerURL, 'explorerURL+++');

  try {
    for (let i = 0; i < data.length; i++) {
      console.log(
        data[i].value,
        ' data[i].value+++ßßß',
        typeof data[i].value,
        'which type format',
      );
      data[i].explorerURL = explorerURL;

      data[i].value = !isEmpty(contractAddress)
        ? data[i].value / 10 ** decimal
        : data[i] && data[i].value && parseFloat(data[i].value) > 0
        ? ethers.formatEther(data[i].value)
        : 0;

      if (data[i]?.from?.toLowerCase() === address?.toLowerCase()) {
        data[i].procesType = 'Send';
      } else if (data[i]?.to?.toLowerCase() === address?.toLowerCase()) {
        data[i].procesType = 'Receive';
      } else {
        data[i].procesType = 'Other Transactions';
      }
    }

    return {
      result: !isEmpty(data) && data, //data?.reverse()
      status: true,
    };
  } catch (e) {
    console.log('e getTransaction evm', e);
    return {
      result: [],
      status: false,
    };
  }
};

export const getEvmTokenInfoByContract = async params => {
  const {contractAddress} = params;
  const {rpcUrl} = await getEvmRpcURls(params);
  try {
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const byteCode = await provider.getCode(contractAddress);
    if (isEmpty(byteCode) || byteCode === '0x') {
      return {
        status: false,
        msg: 'Invalid Contract Address. Check your network type.',
      };
    }

    const contract = new ethers.Contract(contractAddress, BEP20, provider);
    const readWithFallback = async (readers, defaultValue = '') => {
      for (const reader of readers) {
        try {
          const value = await reader();
          if (!isEmpty(value) || value === 0) {
            return value;
          }
        } catch (err) {}
      }
      return defaultValue;
    };

    const decodeBytes32 = value => {
      try {
        return ethers.decodeBytes32String(value);
      } catch (e) {
        return value;
      }
    };

    const name = await readWithFallback(
      [
        async () => await contract.name(),
        async () => await contract._name(),
        async () => {
          const altContract = new ethers.Contract(
            contractAddress,
            ['function name() view returns (bytes32)'],
            provider,
          );
          return decodeBytes32(await altContract.name());
        },
      ],
      '',
    );
    const symbol = await readWithFallback(
      [
        async () => await contract.symbol(),
        async () => await contract._symbol(),
        async () => {
          const altContract = new ethers.Contract(
            contractAddress,
            ['function symbol() view returns (bytes32)'],
            provider,
          );
          return decodeBytes32(await altContract.symbol());
        },
      ],
      '',
    );
    const decimals = await readWithFallback(
      [async () => await contract.decimals(), async () => await contract._decimals()],
      '',
    );

    if (isEmpty(name) || isEmpty(symbol) || isEmpty(decimals)) {
      return {
        status: false,
        msg: 'Unable to read token metadata from this contract on selected network.',
      };
    }

    return {
      tokenName: name,
      decimal: parseInt(decimals),
      tokenSymbol: symbol,
      status: true,
    };
  } catch (e) {
    console.log('getEvmTokenInfoByContract e', e);
    return {
      status: false,
      msg: 'Invalid Contract Address. Check your network type.',
    };
  }
};
