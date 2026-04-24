import {formatJsonRpcError, formatJsonRpcResult} from '@json-rpc-tools/utils';
import {ethers} from 'ethers';
// import Web3 from 'web3';
import {getSdkError} from '@walletconnect/utils';
import isEmpty from '../../../../../Global/Helper/isEmpty';
import {WalletConstants} from '../../../../../config/Wallet/WalletConstants';

// Set the provider using the URL of an Ethereum node

export async function handleTransaction(id, param, rpcURL) {
  const providerUrl = !isEmpty(rpcURL) ? rpcURL : WalletConstants.BNB_RPC;
  // const web3Instance = new Web3(new Web3.providers.HttpProvider(providerUrl));
  // const provider = new ethers.providers.JsonRpcProvider(providerUrl);
  // const wallet = new ethers.Wallet(global.privatKeyForConnectWallet, provider);

  // try {
  //   const nonce = await web3Instance.eth.getTransactionCount(param[0]?.from);
  //   console.log('nonce', nonce);
  //   const gasPrice = await web3Instance.eth.getGasPrice();
  //   console.log('gasPrice', gasPrice);

  //   const rawTransaction = {
  //     nonce: web3Instance.utils.toHex(nonce),
  //     gasPrice: web3Instance.utils.toHex(gasPrice),
  //     gasLimit: param[0]?.gas,
  //     to: param[0]?.to,
  //     value: param[0]?.value,
  //     data: param[0]?.data,
  //     from: param[0]?.from,
  //   };
  //   console.log('rawTransaction', rawTransaction);

  //   const transactionResponse = await wallet.sendTransaction(rawTransaction);

  //   console.log('Transaction hash:', transactionResponse.hash);

  //   return formatJsonRpcResult(id, transactionResponse.hash);
  // } catch (error) {
  //   console.log('Transaction error:', error);
  // }
}

export async function handleSignMsg(id, msg, rpcURL) {
  const providerUrl = !isEmpty(rpcURL) ? rpcURL : WalletConstants.BNB_RPC;
  const provider = new ethers.providers.JsonRpcProvider(providerUrl);
  const wallet = new ethers.Wallet(global.privatKeyForConnectWallet, provider);
  const signatureMsg = await wallet.signMessage(msg);
  return formatJsonRpcResult(id, signatureMsg);
}

export async function rejectTransaction(id) {
  return formatJsonRpcError(id, getSdkError('USER_REJECTED_METHODS').message);
}
