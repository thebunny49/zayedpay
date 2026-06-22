import Web3 from 'web3';
import RouterABI from '../../ABI/RouterABI.json';
import BEP20ABI from '../../ABI/BEP20.json';
import {ethers} from '../../BlockChainActions/QuickCryptoEthers';
import {WalletConstants} from '../../config/Wallet/WalletConstants';
import {getActiveBnbSwapNetwork} from '../../config/Swap/bnbSwapConfig';
import {transferCrypto} from '../../BlockChainActions/Wallet';
import {convert} from '../../Global/Helper/convert';
import {SaveCommissionApi} from '../../api/Actions';
import {log} from 'mathjs';
import {fromWei, hexWeiToNumber, multiplyWeiValues, weiToIntegerString} from '../../Global/Helper/bigIntSafe';

let cachedBnbRpc = null;
let cachedWeb3 = null;
let cachedEthersProvider = null;

function getWeb3() {
  const rpc = getActiveBnbSwapNetwork().rpc;
  if (cachedBnbRpc !== rpc) {
    cachedBnbRpc = rpc;
    cachedWeb3 = new Web3(rpc);
    cachedEthersProvider = null;
  }
  return cachedWeb3;
}

function getEthersProvider() {
  const rpc = getActiveBnbSwapNetwork().rpc;
  if (cachedBnbRpc !== rpc) {
    cachedBnbRpc = rpc;
    cachedWeb3 = new Web3(rpc);
    cachedEthersProvider = null;
  }
  if (!cachedEthersProvider) {
    cachedEthersProvider = new ethers.JsonRpcProvider(
      rpc,
      {chainId: getActiveBnbSwapNetwork().chainId, name: 'bnb'},
      {staticNetwork: true},
    );
  }
  return cachedEthersProvider;
}

function getBnbRouter() {
  return getActiveBnbSwapNetwork().router;
}

/** Native gas coin (tBNB/BNB), not WBNB ERC20 balance. */
function isNativeBnbForSwap(symbol, tokenAddress) {
  const sym = String(symbol || '').toUpperCase();
  if (sym === 'WBNB') {
    return false;
  }
  if (sym === 'BNB' || sym === 'TBNB') {
    return true;
  }
  const wbnb = String(getActiveBnbSwapNetwork().wbnb || '').toLowerCase();
  const addr = String(tokenAddress || '').toLowerCase();
  return wbnb && addr === wbnb && (sym === 'BNB' || sym === 'TBNB' || !sym);
}

export async function swapBalances(fromData, toData, wallet) {
  if (!wallet) {
    return {
      fromBalanceOf: 0,
      fromBalance: 0,
      toBalanceOf: 0,
      toBalance: 0,
    };
  }
  try {
    const fromNative = fromData && isNativeBnbForSwap(fromData.symbol, fromData.address);
    const toNative = toData && isNativeBnbForSwap(toData.symbol, toData.address);

    if (fromData && !fromNative && toData && !toNative) {
      const fromResult = await getUserBalance(
        fromData.address,
        fromData.symbol,
        fromData.decimals,
        wallet,
      );
      const toResult = await getUserBalance(
        toData.address,
        toData.symbol,
        toData.decimals,
        wallet,
      );
      return {
        fromBalanceOf: fromResult.balanceOf,
        fromBalance: fromResult.balance,
        toBalanceOf: toResult.balanceOf,
        toBalance: toResult.balance,
      };
    } else if (fromData && fromNative && toData && toData.symbol != '') {
      const fromResult = await getUserBalance(
        fromData.address,
        fromData.symbol,
        fromData.decimals,
        wallet,
      );
      const toResult = await getUserBalance(
        toData.address,
        toData.symbol,
        toData.decimals,
        wallet,
      );
      return {
        fromBalanceOf: fromResult.balanceOf,
        fromBalance: fromResult.balance,
        toBalanceOf: toResult.balanceOf,
        toBalance: toResult.balance,
      };
    } else if (toData && toNative && fromData && fromData.symbol != '') {
      const fromResult = await getUserBalance(
        fromData.address,
        fromData.symbol,
        fromData.decimals,
        wallet,
      );
      const toResult = await getUserBalance(
        toData.address,
        toData.symbol,
        toData.decimals,
        wallet,
      );
      return {
        fromBalanceOf: fromResult.balanceOf,
        fromBalance: fromResult.balance,
        toBalanceOf: toResult.balanceOf,
        toBalance: toResult.balance,
      };
    }
  } catch (err) {
    return {
      fromBalanceOf: 0,
      fromBalance: 0,
      toBalanceOf: 0,
      toBalance: 0,
    };
  }
}

export async function getUserBalance(
  passedAddress,
  passedSymbol,
  decimals,
  wallet,
) {
  if (!wallet) {
    return {balance: 0, balanceOf: 0};
  }
  try {
    const provider = getEthersProvider();
    if (isNativeBnbForSwap(passedSymbol, passedAddress)) {
      const Bal = await provider.getBalance(wallet);
      const human = parseFloat(ethers.formatEther(Bal));
      return {
        balance: Number.isFinite(human) ? human : 0,
        balanceOf: Bal.toString(),
      };
    }
    const contractAddr = String(passedAddress || '').trim();
    if (!contractAddr) {
      return {balance: 0, balanceOf: 0};
    }
    const contract = new ethers.Contract(contractAddr, BEP20ABI, provider);
    const rawBal = await contract.balanceOf(wallet);
    let dec = parseInt(decimals, 10);
    if (!Number.isFinite(dec) || dec < 0) {
      try {
        dec = Number(await contract.decimals());
      } catch (e) {
        dec = 18;
      }
    }
    const human = parseFloat(ethers.formatUnits(rawBal, dec));
    return {
      balance: Number.isFinite(human) ? human : 0,
      balanceOf: rawBal.toString(),
    };
  } catch (err) {
    console.log('getUserBalance', passedSymbol, err?.message || err);
    return {
      balance: 0,
      balanceOf: 0,
    };
  }
}

export async function swapping(
  swapdata,
  walletArr,
  balanceOf,
  adminFeeData,
  checkAmount,
) {
  console.log(
    swapdata,
    'swapdata+++++',
    getBnbRouter(),
    ' getBnbRouter()++',
  );
  try {
    var address = walletArr.length != 0 && walletArr[0].walletaddress;
    let privateKey = walletArr.length != 0 && walletArr[0].privKey;

    let result1 = privateKey.substring(0, 2);
    var account;
    if (result1 == '0x') {
      account = getWeb3().eth.accounts.privateKeyToAccount(privateKey);
    } else {
      account = getWeb3().eth.accounts.privateKeyToAccount('0x' + privateKey);
    }
    getWeb3().eth.accounts.wallet.add(account);

    var BNBBal = fromWei(await getWeb3().eth.getBalance(address), 18);

    var result = {};
    const web3 = getWeb3();
    var Contract = new web3.eth.Contract(RouterABI, getBnbRouter());
    var minutes = 100;
    var deadlineval = parseInt(Date.now() / 1000) + minutes * 60;
    if (swapdata.fromsymbol === 'BNB' || swapdata.tosymbol === 'BNB') {
      if (swapdata.fromsymbol === 'BNB') {
        if (swapdata.id === 'from') {
          let estimateGas = await Contract.methods
            .swapExactETHForTokens(
              swapdata.amountOutMin.toString(),
              swapdata.path,
              address,
              deadlineval.toString(),
            )
            .estimateGas({
              from: address,
              value: swapdata.payableAmount.toString(),
            });
          let gesFee = parseFloat(estimateGas) + parseFloat(80000);
          // console.log(gesFee / 10 ** 9, 'gesFeegesFeegesFee', BNBBal);
          if (BNBBal < gesFee / 10 ** 9) {
            return {
              value: '',
              status: false,
              error: 'insufficient Gas Fee',
            };
          }

          let resp = await Contract.methods
            .swapExactETHForTokens(
              swapdata.amountOutMin.toString(),
              swapdata.path,
              address,
              deadlineval.toString(),
            )
            .send({
              from: address,
              value: swapdata.payableAmount.toString(),
              gas: gesFee,
            });
          result = resp;
        } else {
          let estimateGas = await Contract.methods
            .swapETHForExactTokens(
              swapdata.amountOut.toString(),
              swapdata.path,
              address,
              deadlineval.toString(),
            )
            .estimateGas({
              from: address,
              value: swapdata.payableAmount.toString(),
            });
          let gesFee = parseFloat(estimateGas) + parseFloat(80000);

          if (BNBBal < gesFee / 10 ** 9) {
            return {
              value: '',
              status: false,
              error: 'insufficient Gas Fee',
            };
          }

          let resp = await Contract.methods
            .swapETHForExactTokens(
              swapdata.amountOut.toString(),
              swapdata.path,
              address,
              deadlineval.toString(),
            )
            .send({
              from: address,
              value: swapdata.payableAmount.toString(),
              gas: gesFee,
            });
          result = resp;
        }
      } else {
        if (swapdata.id === 'from') {
          var amountIn = swapdata.amountIn;
          if (
            parseFloat(swapdata.amountIn) > parseFloat(balanceOf.balanceOf) ||
            parseFloat(swapdata.amountIn) == parseFloat(balanceOf.balanceOf)
          ) {
            amountIn = balanceOf.balanceOf;
          }

          var methodName = 'swapExactTokensForETH';

          let estimateGas = await Contract.methods[methodName](
            amountIn.toString(),
            swapdata.amountOutMin.toString(),
            swapdata.path,
            address,
            deadlineval.toString(),
          ).estimateGas({from: address});
          let gesFee = parseFloat(estimateGas) + parseFloat(80000);

          if (BNBBal < gesFee / 10 ** 9) {
            return {
              value: '',
              status: false,
              error: 'insufficient Gas Fee',
            };
          }

          let resp = await Contract.methods[methodName](
            amountIn.toString(),
            swapdata.amountOutMin.toString(),
            swapdata.path,
            address,
            deadlineval.toString(),
          ).send({from: address, gas: gesFee});
          result = resp;
        } else {
          let estimateGas = await Contract.methods
            .swapTokensForExactETH(
              swapdata.amountOut.toString(),
              swapdata.amountInMax.toString(),
              swapdata.path,
              address,
              deadlineval.toString(),
            )
            .estimateGas({from: address});
          let gesFee = parseFloat(estimateGas) + parseFloat(80000);

          if (BNBBal < gesFee / 10 ** 9) {
            return {
              value: '',
              status: false,
              error: 'insufficient Gas Fee',
            };
          }

          let resp = await Contract.methods
            .swapTokensForExactETH(
              swapdata.amountOut.toString(),
              swapdata.amountInMax.toString(),
              swapdata.path,
              address,
              deadlineval.toString(),
            )
            .send({from: address, gas: gesFee});
          result = resp;
        }
      }
    } else {
      if (swapdata.id === 'from') {
        var amountIn = swapdata.amountIn;
        if (
          parseFloat(swapdata.amountIn) > parseFloat(balanceOf.balanceOf) ||
          parseFloat(swapdata.amountIn) == parseFloat(balanceOf.balanceOf)
        ) {
          amountIn = balanceOf.balanceOf;
        }

        var methodName = 'swapExactTokensForTokens';

        let estimateGas = await Contract.methods[methodName](
          amountIn.toString(),
          swapdata.amountOutMin.toString(),
          swapdata.path,
          address,
          deadlineval.toString(),
        ).estimateGas({from: address});

        let gesFee = parseFloat(estimateGas) + parseFloat(80000);

        if (BNBBal < gesFee / 10 ** 9) {
          return {
            value: '',
            status: false,
            error: 'insufficient Gas Fee',
          };
        }

        let resp = await Contract.methods[methodName](
          amountIn.toString(),
          swapdata.amountOutMin.toString(),
          swapdata.path,
          address,
          deadlineval.toString(),
        ).send({from: address, gas: gesFee});
        result = resp;
      } else {
        let estimateGas = await Contract.methods
          .swapTokensForExactTokens(
            swapdata.amountOut.toString(),
            swapdata.amountInMax.toString(),
            swapdata.path,
            address,
            deadlineval.toString(),
          )
          .estimateGas({from: address});

        let gesFee = parseFloat(estimateGas) + parseFloat(80000);

        if (BNBBal < gesFee / 10 ** 9) {
          return {
            value: '',
            status: false,
            error: 'insufficient Gas Fee',
          };
        }

        let resp = await Contract.methods
          .swapTokensForExactTokens(
            swapdata.amountOut.toString(),
            swapdata.amountInMax.toString(),
            swapdata.path,
            address,
            deadlineval.toString(),
          )
          .send({from: address, gas: gesFee});
        result = resp;
      }
    }

    // if(fromsy==="BNB"){
    //   transferBTC()
    // }else{
    //   transferBTC()
    // }

    //for save history in localdb
    let newTransactionDate = new Date();
    // saveSwapHistory({
    //   fromCurrency: swapdata.fromsymbol,
    //   toCurrency: swapdata.tosymbol,
    //   tokenType: 'BEP20',
    //   timestamp: newTransactionDate.toString(),
    //   procesType: 'Swap',
    //   walletAddress: address,
    //   txid: result.transactionHash,
    //   status: result.status ? 'Success' : 'Failed',
    //   fromAmount: swapdata.saveFromAmount,
    //   toAmount: swapdata.saveToAmount,
    //   amount: swapdata.saveToAmount,
    // });

    return {
      value: result,
      status: true,
    };
  } catch (err) {
    console.log(err, 'swap errorrrrrrr');
    return {
      value: '',
      status: false,
      error: err,
    };
  }
}

export async function gasCalculation() {
  try {
    let gasPrice = await getWeb3().eth.getGasPrice();
    // console.log(gasPrice, 'gasPricegasPricegasPrice');
    let gasLimit = 50000;
    return multiplyWeiValues(gasPrice, gasLimit);
  } catch (err) {
    console.log('gasCalculation err', err);
    return 0;
  }
}

export async function getEstimateGasSwap(
  swapdata,
  walletArr,
  balanceOf,
  adminFeeData,
  checkAmount,
) {
  // console.log(checkAmount, 'checkAmount');
  try {
    var address = walletArr.length != 0 && walletArr[0].walletaddress;
    let privateKey = walletArr.length != 0 && walletArr[0].privKey;

    let result1 = privateKey.substring(0, 2);
    var account;
    if (result1 == '0x') {
      account = getWeb3().eth.accounts.privateKeyToAccount(privateKey);
    } else {
      account = getWeb3().eth.accounts.privateKeyToAccount('0x' + privateKey);
    }
    getWeb3().eth.accounts.wallet.add(account);

    var BNBBal = fromWei(await getWeb3().eth.getBalance(address), 18);

    var result = {};
    const web3 = getWeb3();
    var Contract = new web3.eth.Contract(RouterABI, getBnbRouter());
    var minutes = 100;
    var gasFee = 0;
    var deadlineval = parseInt(Date.now() / 1000) + minutes * 60;
    if (swapdata.fromsymbol === 'BNB' || swapdata.tosymbol === 'BNB') {
      if (swapdata.fromsymbol === 'BNB') {
        if (swapdata.id === 'from') {
          let estimateGas = await Contract.methods
            .swapExactETHForTokens(
              swapdata.amountOutMin.toString(),
              swapdata.path,
              address,
              deadlineval.toString(),
            )
            .estimateGas({
              from: address,
              value: swapdata.payableAmount.toString(),
            });
          gasFee = parseFloat(estimateGas) + parseFloat(400000);
        } else {
          let estimateGas = await Contract.methods
            .swapETHForExactTokens(
              swapdata.amountOut.toString(),
              swapdata.path,
              address,
              deadlineval.toString(),
            )
            .estimateGas({
              from: address,
              value: swapdata.payableAmount.toString(),
            });
          gasFee = parseFloat(estimateGas) + parseFloat(400000);
        }
      } else {
        if (swapdata.id === 'from') {
          var amountIn = swapdata.amountIn;
          if (
            parseFloat(swapdata.amountIn) > parseFloat(balanceOf.balanceOf) ||
            parseFloat(swapdata.amountIn) == parseFloat(balanceOf.balanceOf)
          ) {
            amountIn = balanceOf.balanceOf;
          }

          var methodName = 'swapExactTokensForETH';

          let estimateGas = await Contract.methods[methodName](
            amountIn.toString(),
            swapdata.amountOutMin.toString(),
            swapdata.path,
            address,
            deadlineval.toString(),
          ).estimateGas({from: address});
          gasFee = parseFloat(estimateGas) + parseFloat(400000);
        } else {
          let estimateGas = await Contract.methods
            .swapTokensForExactETH(
              swapdata.amountOut.toString(),
              swapdata.amountInMax.toString(),
              swapdata.path,
              address,
              deadlineval.toString(),
            )
            .estimateGas({from: address});
          gasFee = parseFloat(estimateGas) + parseFloat(400000);
        }
      }
    } else {
      if (swapdata.id === 'from') {
        var amountIn = swapdata.amountIn;
        if (
          parseFloat(swapdata.amountIn) > parseFloat(balanceOf.balanceOf) ||
          parseFloat(swapdata.amountIn) == parseFloat(balanceOf.balanceOf)
        ) {
          amountIn = balanceOf.balanceOf;
        }

        var methodName = 'swapExactTokensForTokens';

        let estimateGas = await Contract.methods[methodName](
          amountIn.toString(),
          swapdata.amountOutMin.toString(),
          swapdata.path,
          address,
          deadlineval.toString(),
        ).estimateGas({from: address});

        gasFee = parseFloat(estimateGas) + parseFloat(400000);
      } else {
        let estimateGas = await Contract.methods
          .swapTokensForExactTokens(
            swapdata.amountOut.toString(),
            swapdata.amountInMax.toString(),
            swapdata.path,
            address,
            deadlineval.toString(),
          )
          .estimateGas({from: address});

        gasFee = parseFloat(estimateGas) + parseFloat(400000);
      }
    }
    return {
      value: gasFee,
      status: true,
    };
  } catch (err) {
    console.log(err, 'swap errorrrrrrr');
    return {
      gasFee: 0,
      status: false,
      error: err,
    };
  }
}

export async function getBnbBalance(wallet) {
  try {
    let Bal = await getWeb3().eth.getBalance(wallet);
    return {
      balance: fromWei(Bal, 18),
      balanceOf: weiToIntegerString(Bal),
    };
  } catch (err) {
    return {
      balance: 0,
      balanceOf: 0,
    };
  }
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
