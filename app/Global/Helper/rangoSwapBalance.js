import {ethers} from '../../BlockChainActions/QuickCryptoEthers';
import BEP20ABI from '../../ABI/BEP20.json';
import {WalletConstants} from '../../config/Wallet/WalletConstants';
import {POLYGON_SWAP_NETWORK_KEY} from '../../config/Swap/rangoConfig';

function getRpcForNetwork(networkName) {
  if (networkName === 'ETH') {
    return WalletConstants.ETH_RPC;
  }
  if (networkName === POLYGON_SWAP_NETWORK_KEY) {
    return WalletConstants.MATIC_RPC;
  }
  return WalletConstants.BNB_RPC;
}

function isNativeCoin(symbol) {
  const s = String(symbol || '').toUpperCase();
  return s === 'ETH' || s === 'BNB' || s === 'MATIC' || s === 'POL';
}

/** On-chain balance for Rango swap picker (mainnet ETH / BSC / Polygon). */
export async function getRangoSwapTokenBalance(networkName, token, walletAddress) {
  if (!walletAddress || !token?.symbol) {
    return {balance: 0};
  }

  try {
    const provider = new ethers.JsonRpcProvider(getRpcForNetwork(networkName));

    if (isNativeCoin(token.symbol)) {
      const raw = await provider.getBalance(walletAddress);
      const human = parseFloat(ethers.formatEther(raw));
      return {balance: Number.isFinite(human) ? human : 0};
    }

    const contractAddr = String(token.address || '').trim();
    if (!contractAddr) {
      return {balance: 0};
    }

    const contract = new ethers.Contract(contractAddr, BEP20ABI, provider);
    const rawBal = await contract.balanceOf(walletAddress);
    const dec = parseInt(token.decimals, 10) || 18;
    const human = parseFloat(ethers.formatUnits(rawBal, dec));
    return {balance: Number.isFinite(human) ? human : 0};
  } catch (e) {
    console.log('getRangoSwapTokenBalance', token?.symbol, e?.message || e);
    return {balance: 0};
  }
}
