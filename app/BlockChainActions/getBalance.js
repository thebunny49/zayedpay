import {ethers} from './QuickCryptoEthers';
import BEP20 from './ABI/BEP20.json';
import {convert} from '../Global/Helper/convert';
import isEmpty from '../Global/Helper/isEmpty';
import {getEvmRpcURls} from './EVMActions';
import {getBTCBalance} from './BTCActions';
import TronWeb from 'tronweb';
import {WalletConstants} from '../config/Wallet/WalletConstants';
import {Multicall} from 'ethereum-multicall';
import {formatNumber} from '../Global/Helper/HelperJSFunc';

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
    var decimals = tokenList[p2].decimal;

    var bal = await getFormatMulticall(balanceResult, 'tokenBalances-' + p2, 0);
    bal = bal && bal.hex ? bal.hex / 10 ** decimals : 0;

    tokenList[p2].balance = bal;
    tokenList[p2].accurateBal = parseFloat(bal);
  }

  return {
    result: tokenList,
    result1: tokenList,
    status: true,
  };
};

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

const getBalance = async currencyDetails => {
  let currencyName = currencyDetails?.currencyName;
  let tokenType = currencyDetails?.tokenType;
  let evmType = currencyDetails?.evmType;
  let privateKey = currencyDetails?.privKey;
  let params = {
    currencyName: currencyName,
    tokenType: tokenType,
    evmType: evmType,
  };

  const {rpcUrl} = await getEvmRpcURls(params);
  const providerBNB = ethers.getDefaultProvider(rpcUrl);
  const providerETH = ethers.getDefaultProvider(rpcUrl);

  let address = currencyDetails?.walletaddress;
  let contractAddress = currencyDetails?.contractAddress;
  let balance;
  let contract;
  let tronWeb;

  if (tokenType == 'TRC20') {
    tronWeb = new TronWeb({
      fullNode: WalletConstants.TRX_RPC,
      solidityNode: WalletConstants.TRX_RPC,
      eventServer: WalletConstants.TRX_RPC,
      privateKey: privateKey,
    });
  }
  //for currency balance
  if (isEmpty(contractAddress)) {
    try {
      if (tokenType == 'BEP20') {
        balance = await providerBNB.getBalance(address);
        balance = ethers.formatEther(balance);
        balance = await convert(balance);
      } else if (tokenType == 'ERC20') {
        balance = await providerETH.getBalance(address);
        balance = ethers.formatEther(balance);
        balance = await convert(balance);
        console.log(balance, 'balance+++eth');
      } else if (tokenType == 'BTC') {
        balance = await getBTCBalance(address);
      } else if (tokenType == 'TRC20') {
        var balanceOf = await tronWeb.trx.getBalance(address);
        balance = balanceOf / 10 ** 6;
        balance = await convert(balance);
      }
    } catch (e) {
      console.log('error on currency balance', e);
      balance = 0;
    }
  }
  //for token balance
  else {
    try {
      if (tokenType == 'BEP20') {
        contract = new ethers.Contract(contractAddress, BEP20, providerBNB);
        balance = await contract.balanceOf(address);
        let decimals = await contract.decimals();
        balance = ethers.formatUnits(balance, decimals);
      } else if (tokenType == 'ERC20') {
        contract = new ethers.Contract(contractAddress, BEP20, providerETH);
        balance = await contract.balanceOf(address);
        let decimals = await contract.decimals();
        balance = ethers.formatUnits(balance, decimals);
        balance = await convert(balance);
      } else if (tokenType == 'TRC20') {
        contract = await tronWeb.contract().at(contractAddress);

        let balanceOf = await contract.balanceOf(address).call();
        balanceOf = balanceOf && balanceOf._hex ? parseInt(balanceOf._hex) : 0;
        let decimals = await contract.decimals().call();
        balance = balanceOf / 10 ** parseFloat(decimals);

        balance = await convert(balance);
      }
    } catch (e) {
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
