import Web3 from 'web3';
import RouterABI from '../../ABI/RouterABI.json';
import BEP20ABI from '../../ABI/BEP20.json';
import {WalletConstants} from '../../config/Wallet/WalletConstants';
import {transferCrypto} from '../../BlockChainActions/Wallet';
import {convert} from '../../Global/Helper/convert';
import {SaveCommissionApi} from '../../api/Actions';
import {log} from 'mathjs';
import {fromWei, hexWeiToNumber, multiplyWeiValues, weiToIntegerString} from '../../Global/Helper/bigIntSafe';

var web3 = new Web3(WalletConstants.BNB_RPC);

export async function swapBalances(fromData, toData, wallet) {
  try {
    if (
      fromData &&
      fromData.symbol != 'BNB' &&
      toData &&
      toData.symbol != 'BNB'
    ) {
      var fromContract = new web3.eth.Contract(BEP20ABI, fromData.address);
      var fromBal = await fromContract.methods.balanceOf(wallet).call();

      var toContract = new web3.eth.Contract(BEP20ABI, toData.address);
      var toBal = await toContract.methods.balanceOf(wallet).call();

      return {
        fromBalanceOf: weiToIntegerString(fromBal),
        fromBalance: fromWei(fromBal, fromData.decimals),
        toBalanceOf: weiToIntegerString(toBal),
        toBalance: fromWei(toBal, toData.decimals),
      };
    } else if (
      fromData &&
      fromData.symbol == 'BNB' &&
      toData &&
      toData.symbol != ''
    ) {
      let fromBal = await web3.eth.getBalance(wallet);

      var toContract = new web3.eth.Contract(BEP20ABI, toData.address);
      var toBal = await toContract.methods.balanceOf(wallet).call();

      return {
        fromBalanceOf: weiToIntegerString(fromBal),
        fromBalance: fromWei(fromBal, 18),
        toBalanceOf: weiToIntegerString(toBal),
        toBalance: fromWei(toBal, toData.decimals),
      };
    } else if (
      toData &&
      toData.symbol == 'BNB' &&
      fromData &&
      fromData.symbol != ''
    ) {
      var fromContract = new web3.eth.Contract(BEP20ABI, fromData.address);
      var fromBal = await fromContract.methods.balanceOf(wallet).call();

      let toBal = await web3.eth.getBalance(wallet);

      return {
        fromBalanceOf: weiToIntegerString(fromBal),
        fromBalance: fromWei(fromBal, fromData.decimals),
        toBalanceOf: weiToIntegerString(toBal),
        toBalance: fromWei(toBal, 18),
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
  try {
    if (passedSymbol == 'BNB') {
      let Bal = await web3.eth.getBalance(wallet);
      return {
        balance: fromWei(Bal, 18),
        balanceOf: weiToIntegerString(Bal),
      };
    } else {
      var Contract = new web3.eth.Contract(BEP20ABI, passedAddress);
      const rawBal = await Contract.methods.balanceOf(wallet).call();
      const balVal = fromWei(rawBal, decimals);
      return {
        balance: balVal.toString(),
        balanceOf: weiToIntegerString(rawBal),
      };
    }
  } catch (err) {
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
    WalletConstants.BNBRouter,
    ' WalletConstants.BNBRouter++',
  );
  try {
    var address = walletArr.length != 0 && walletArr[0].walletaddress;
    let privateKey = walletArr.length != 0 && walletArr[0].privKey;

    let result1 = privateKey.substring(0, 2);
    var account;
    if (result1 == '0x') {
      account = web3.eth.accounts.privateKeyToAccount(privateKey);
    } else {
      account = web3.eth.accounts.privateKeyToAccount('0x' + privateKey);
    }
    web3.eth.accounts.wallet.add(account);

    var BNBBal = fromWei(await web3.eth.getBalance(address), 18);

    var result = {};
    var Contract = new web3.eth.Contract(RouterABI, WalletConstants.BNBRouter);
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
    let gasPrice = await web3.eth.getGasPrice();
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
      account = web3.eth.accounts.privateKeyToAccount(privateKey);
    } else {
      account = web3.eth.accounts.privateKeyToAccount('0x' + privateKey);
    }
    web3.eth.accounts.wallet.add(account);

    var BNBBal = fromWei(await web3.eth.getBalance(address), 18);

    var result = {};
    var Contract = new web3.eth.Contract(RouterABI, WalletConstants.BNBRouter);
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
    let Bal = await web3.eth.getBalance(wallet);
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
