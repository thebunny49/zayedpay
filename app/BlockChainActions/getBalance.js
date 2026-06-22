import {ethers} from './QuickCryptoEthers';
import BEP20 from './ABI/BEP20.json';
import {convert} from '../Global/Helper/convert';
import isEmpty from '../Global/Helper/isEmpty';
import {createEvmJsonRpcProvider, getEvmRpcURls} from './EVMActions';
import {getBTCBalance} from './BTCActions';
import TronWeb from 'tronweb';
import {WalletConstants} from '../config/Wallet/WalletConstants';
import {Multicall} from 'ethereum-multicall';
import {formatNumber} from '../Global/Helper/HelperJSFunc';

const tokenDecimalsCache = new Map();

function normalizeContractKey(contractAddress) {
  return String(contractAddress || '').trim().toLowerCase();
}

function parseDecimalsValue(value, fallback = 18) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

async function resolveEvmTokenDecimals(contract, currencyDetails, contractAddress) {
  const fromCurrency = parseDecimalsValue(
    currencyDetails?.decimal ?? currencyDetails?.decimals,
    NaN,
  );
  if (Number.isFinite(fromCurrency)) {
    return fromCurrency;
  }

  const cacheKey = normalizeContractKey(contractAddress);
  if (cacheKey && tokenDecimalsCache.has(cacheKey)) {
    return tokenDecimalsCache.get(cacheKey);
  }

  const resolved = parseDecimalsValue(await contract.decimals(), 18);
  if (cacheKey) {
    tokenDecimalsCache.set(cacheKey, resolved);
  }
  return resolved;
}

async function resolveTronTokenDecimals(contract, currencyDetails, contractAddress) {
  const fromCurrency = parseDecimalsValue(
    currencyDetails?.decimal ?? currencyDetails?.decimals,
    NaN,
  );
  if (Number.isFinite(fromCurrency)) {
    return fromCurrency;
  }

  const cacheKey = normalizeContractKey(contractAddress);
  if (cacheKey && tokenDecimalsCache.has(cacheKey)) {
    return tokenDecimalsCache.get(cacheKey);
  }

  const resolved = parseDecimalsValue(await contract.decimals().call(), 6);
  if (cacheKey) {
    tokenDecimalsCache.set(cacheKey, resolved);
  }
  return resolved;
}

function parseTronRawBalance(rawValue) {
  if (rawValue == null || rawValue === '') {
    return 0;
  }

  if (typeof rawValue === 'number') {
    return Number.isFinite(rawValue) ? rawValue : 0;
  }
  if (typeof rawValue === 'bigint') {
    return Number(rawValue);
  }
  if (typeof rawValue === 'string') {
    const normalized = rawValue.trim();
    if (!normalized) {
      return 0;
    }
    if (normalized.startsWith('0x') || normalized.startsWith('0X')) {
      const hexParsed = parseInt(normalized.slice(2), 16);
      return Number.isFinite(hexParsed) ? hexParsed : 0;
    }
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  if (typeof rawValue === 'object') {
    if (rawValue._hex != null) {
      const hexParsed = parseInt(String(rawValue._hex).replace(/^0x/i, ''), 16);
      return Number.isFinite(hexParsed) ? hexParsed : 0;
    }
    if (rawValue.hex != null) {
      const hexParsed = parseInt(String(rawValue.hex).replace(/^0x/i, ''), 16);
      return Number.isFinite(hexParsed) ? hexParsed : 0;
    }
    if (typeof rawValue.toString === 'function') {
      return parseTronRawBalance(rawValue.toString());
    }
  }

  return 0;
}

const getBalanceMultiCall = async (tokenList, rpcUrl) => {
  let tokenBalArr = [];

  //set Array param for multicall
  for (var p1 = 0; p1 < tokenList.length; p1++) {
    tokenBalArr.push({
      reference: 'tokenBalances-' + p1,
      contractAddress: tokenList[p1].contractAddress,
      abi: BEP20,
      calls: [
        {
          reference: 'balanceOf',
          methodName: 'balanceOf',
          methodParameters: [tokenList[p1].walletaddress],
        },
      ],
    });
  }

  const multicall = new Multicall({
    nodeUrl: rpcUrl,
    tryAggregate: true,
  });

  const balanceResult = await multicall.call(tokenBalArr);

  //format multicall result
  for (var p2 = 0; p2 < tokenList.length; p2++) {
    var decimals = tokenList[p2].decimal || 18;

    var raw = await getFormatMulticall(balanceResult, 'tokenBalances-' + p2, 0);
    var bal = parseMulticallBalance(raw, decimals);

    tokenList[p2].balance = bal;
    tokenList[p2].accurateBal = parseFloat(bal);
  }

  return {
    result: tokenList,
    result1: tokenList,
    status: true,
  };
};

/** Normalize multicall return (BigInt / hex object / number) to token units. */
function parseMulticallBalance(raw, decimals) {
  if (raw == null || raw === '') {
    return 0;
  }
  let wei = 0;
  if (typeof raw === 'bigint') {
    wei = Number(raw);
  } else if (typeof raw === 'object' && raw.hex != null) {
    const hex = raw.hex;
    wei =
      typeof hex === 'bigint'
        ? Number(hex)
        : parseInt(String(hex).replace(/^0x/i, ''), 16);
  } else if (typeof raw === 'object' && raw._hex != null) {
    wei = parseInt(String(raw._hex).replace(/^0x/i, ''), 16);
  } else {
    wei = Number(raw);
  }
  if (!Number.isFinite(wei)) {
    return 0;
  }
  const dec = parseFloat(decimals) || 18;
  return wei / 10 ** dec;
}

export async function getFormatMulticall(results, name, pos) {
  try {
    var returnVal =
      results &&
      results.results &&
      results.results[name] &&
      results.results[name].callsReturnContext &&
      results.results[name].callsReturnContext &&
      results.results[name].callsReturnContext[pos] &&
      results.results[name].callsReturnContext[pos].returnValues &&
      results.results[name].callsReturnContext[pos].returnValues[0]
        ? results.results[name].callsReturnContext[pos].returnValues[0]
        : '';
    return returnVal;
  } catch (err) {
    return '';
  }
}

const getBalance = async (currencyDetails, options = {}) => {
  const networkName =
    currencyDetails?.networkName || currencyDetails?.networkCurrencyName;
  let currencyName = currencyDetails?.currencyName;
  let tokenType = currencyDetails?.tokenType;
  let evmType = currencyDetails?.evmType;
  let params = {
    currencyName: networkName || currencyName,
    networkName: networkName || currencyName,
    tokenType: tokenType,
    evmType: evmType,
    customNetworks: options.customNetworks,
  };

  const {rpcUrl, chainId} = await getEvmRpcURls(params);
  const provider = createEvmJsonRpcProvider(rpcUrl, chainId);

  let address = currencyDetails?.walletaddress;
  let contractAddress = currencyDetails?.contractAddress;
  let balance;
  let balanceOf = 0;
  let contract;
  let tronWeb;

  if (tokenType == 'TRC20') {
    tronWeb = new TronWeb({
      fullNode: WalletConstants.TRX_RPC,
      solidityNode: WalletConstants.TRX_RPC,
      eventServer: WalletConstants.TRX_RPC,
    });
    // Required by some TRON RPC nodes for constant contract calls.
    if (!isEmpty(address)) {
      tronWeb.setAddress(address);
    }
  }
  //for currency balance
  if (isEmpty(contractAddress)) {
    try {
      if (tokenType == 'BEP20') {
        balance = await provider.getBalance(address);
        balance = ethers.formatEther(balance);
        balance = await convert(balance);
      } else if (tokenType == 'ERC20') {
        balance = await provider.getBalance(address);
        balance = ethers.formatEther(balance);
        balance = await convert(balance);
        console.log(balance, 'balance+++eth');
      } else if (tokenType == 'BTC') {
        balance = await getBTCBalance(address);
      } else if (tokenType == 'TRC20') {
        const rawNativeBalance = await tronWeb.trx.getBalance(address);
        console.log('[TRON_DEBUG][TRX_NATIVE] raw balance response', {
          address,
          rawType: typeof rawNativeBalance,
          rawValue:
            typeof rawNativeBalance === 'object'
              ? rawNativeBalance?.toString?.() || rawNativeBalance
              : rawNativeBalance,
        });
        balanceOf = parseTronRawBalance(rawNativeBalance);
        balance = balanceOf / 10 ** 6;
        balance = await convert(balance);
        console.log('[TRON_DEBUG][TRX_NATIVE] parsed balance', {
          address,
          balanceOf,
          balance,
        });
      }
    } catch (e) {
      console.log('[TRON_DEBUG][TRX_NATIVE] error on currency balance', {
        address,
        error: e?.message || e?.toString?.(),
      });
      console.log('error on currency balance', e);
      balance = 0;
    }
  }
  //for token balance
  else {
    try {
      if (tokenType == 'BEP20') {
        contract = new ethers.Contract(contractAddress, BEP20, provider);
        const rawBal = await contract.balanceOf(address);
        balanceOf = rawBal?.toString?.() || 0;
        let decimals = await resolveEvmTokenDecimals(
          contract,
          currencyDetails,
          contractAddress,
        );
        balance = ethers.formatUnits(rawBal, decimals);
      } else if (tokenType == 'ERC20') {
        contract = new ethers.Contract(contractAddress, BEP20, provider);
        const rawBal = await contract.balanceOf(address);
        balanceOf = rawBal?.toString?.() || 0;
        let decimals = await resolveEvmTokenDecimals(
          contract,
          currencyDetails,
          contractAddress,
        );
        balance = ethers.formatUnits(rawBal, decimals);
        balance = await convert(balance);
      } else if (tokenType == 'TRC20') {
        contract = await tronWeb.contract().at(contractAddress);

        let rawTokenBalance;
        try {
          rawTokenBalance = await contract.balanceOf(address).call({from: address});
        } catch (ownerErr) {
          rawTokenBalance = await contract.balanceOf(address).call();
        }
        console.log('[TRON_DEBUG][TRC20] raw token balance response', {
          address,
          contractAddress,
          rawType: typeof rawTokenBalance,
          rawValue:
            typeof rawTokenBalance === 'object'
              ? rawTokenBalance?.toString?.() || rawTokenBalance
              : rawTokenBalance,
        });
        const rawBal = parseTronRawBalance(rawTokenBalance);
        balanceOf = rawBal;
        let decimals = await resolveTronTokenDecimals(
          contract,
          currencyDetails,
          contractAddress,
        );
        console.log('[TRON_DEBUG][TRC20] decimals + parsed raw balance', {
          address,
          contractAddress,
          decimals,
          rawBal,
        });
        balance = rawBal / 10 ** parseFloat(decimals);

        balance = await convert(balance);
        console.log('[TRON_DEBUG][TRC20] final token balance', {
          address,
          contractAddress,
          balance,
        });
      }
    } catch (e) {
      console.log('[TRON_DEBUG][TRC20] error on token balance', {
        address,
        contractAddress,
        error: e?.message || e?.toString?.(),
      });
      console.log('error on token balance', e);
      balance = 0;
    }
  }
  return {
    balance: isNaN(balance)
      ? 0
      : parseFloat(balance) > 0
      ? parseFloat(balance)?.toFixed(6)
      : 0,
    accurateBal: isNaN(balance)
      ? 0
      : parseFloat(balance) > 0
      ? parseFloat(balance)
      : 0,
    balanceOf: isNaN(balanceOf)
      ? 0
      : parseFloat(balanceOf) > 0
      ? parseFloat(balanceOf)
      : 0,
  };
};

export {getBalance, getBalanceMultiCall};
