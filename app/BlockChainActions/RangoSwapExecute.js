import {ethers} from './QuickCryptoEthers';
import {getActiveBnbSwapNetwork} from '../config/Swap/bnbSwapConfig';
import {POLYGON_SWAP_NETWORK_KEY} from '../config/Swap/rangoConfig';
import {WalletConstants} from '../config/Wallet/WalletConstants';

function getEvmRpcForChainId(chainId) {
  const id = parseInt(chainId, 10);
  if (id === WalletConstants.BnbTestnetNetwork) {
    return WalletConstants.BNB_TESTNET_RPC;
  }
  if (id === WalletConstants.BnbNetwork) {
    return WalletConstants.BNB_RPC;
  }
  if (id === WalletConstants.MATICNetwork) {
    return WalletConstants.MATIC_RPC;
  }
  return WalletConstants.ETH_RPC;
}

/**
 * Sign and broadcast Rango EVM swap transaction payload.
 */
export async function executeRangoEvmSwap({tx, privKey, chainId}) {
  if (!tx || !privKey) {
    return {status: false, msg: 'Missing transaction or wallet key'};
  }

  const rpc = getEvmRpcForChainId(chainId || tx.chainId);
  const provider = new ethers.JsonRpcProvider(rpc);
  const normalizedKey = privKey.startsWith('0x') ? privKey : `0x${privKey}`;
  const signer = new ethers.Wallet(normalizedKey, provider);

  const request = {
    to: tx.txTo || tx.to,
    data: tx.txData || tx.data || '0x',
    value: tx.value != null ? BigInt(tx.value) : 0n,
  };

  if (tx.gasLimit) {
    request.gasLimit = tx.gasLimit;
  }
  if (tx.maxFeePerGas) {
    request.maxFeePerGas = tx.maxFeePerGas;
    request.maxPriorityFeePerGas = tx.maxPriorityFeePerGas || tx.maxFeePerGas;
  } else if (tx.gasPrice) {
    request.gasPrice = tx.gasPrice;
  }

  try {
    const response = await signer.sendTransaction(request);
    const receipt = await response.wait();
    return {
      status: true,
      hash: receipt?.hash || response.hash,
      explorerURL: buildExplorerUrl(chainId, receipt?.hash || response.hash),
    };
  } catch (e) {
    console.log('executeRangoEvmSwap', e);
    return {
      status: false,
      msg: e?.shortMessage || e?.message || 'Transaction failed',
    };
  }
}

function buildExplorerUrl(chainId, hash) {
  const id = parseInt(chainId, 10);
  if (id === WalletConstants.BnbNetwork) {
    return `${WalletConstants.BSC_EXPLORER}${hash}`;
  }
  if (id === WalletConstants.BnbTestnetNetwork) {
    return `https://testnet.bscscan.com/tx/${hash}`;
  }
  if (id === WalletConstants.MATICNetwork) {
    return `${WalletConstants.MATIC_EXPLORER}${hash}`;
  }
  return `${WalletConstants.ETH_EXPLORER}${hash}`;
}

/** Resolve chain id when executing from swap screen context. */
export function resolveChainIdForRangoExecute(networkName) {
  if (networkName === 'ETH') {
    return WalletConstants.ETHNetwork;
  }
  if (networkName === POLYGON_SWAP_NETWORK_KEY) {
    return WalletConstants.MATICNetwork;
  }
  return getActiveBnbSwapNetwork().chainId;
}
