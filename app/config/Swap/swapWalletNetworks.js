import {getCustomNetworks} from '../../BlockChainActions/NetworkStore';
import {
  resolveChainIdForToken,
  isTestnetToken,
} from '../Wallet/networkResolver';
import {BNB_SWAP_NETWORK_KEYS} from './bnbSwapConfig';
import {WalletConstants} from '../Wallet/WalletConstants';

const BSC_TESTNET_CHAIN_ID = WalletConstants.BnbTestnetNetwork;

export function walletRowMatchesBnbSwapNetwork(
  item,
  networkKey,
  customNetworks = [],
) {
  const chainId = resolveChainIdForToken(item, customNetworks);
  const isBep =
    item?.tokenType === 'BEP20' || item?.currencySymbol === 'BNB';
  if (!isBep) {
    return false;
  }

  if (networkKey === BNB_SWAP_NETWORK_KEYS.TESTNET) {
    return chainId === BSC_TESTNET_CHAIN_ID;
  }

  return (
    chainId === WalletConstants.BnbNetwork &&
    !isTestnetToken(item, customNetworks)
  );
}

/**
 * Build swap network keys available for the current wallet (ETH + BNB main/test).
 */
export async function getAvailableSwapNetworks(walletDetails) {
  const customNetworks = await getCustomNetworks();
  const rows = walletDetails || [];
  const networks = [];

  const hasEth = rows.some(item => {
    if (item?.currencySymbol !== 'ETH') {
      return false;
    }
    const chainId = resolveChainIdForToken(item, customNetworks);
    return chainId === WalletConstants.ETHNetwork && !isTestnetToken(item, customNetworks);
  });

  const hasBnbMain = rows.some(item =>
    walletRowMatchesBnbSwapNetwork(
      item,
      BNB_SWAP_NETWORK_KEYS.MAINNET,
      customNetworks,
    ),
  );

  const hasBnbTest = rows.some(item =>
    walletRowMatchesBnbSwapNetwork(
      item,
      BNB_SWAP_NETWORK_KEYS.TESTNET,
      customNetworks,
    ),
  );

  if (hasEth) {
    networks.push('ETH');
  }
  if (hasBnbMain) {
    networks.push(BNB_SWAP_NETWORK_KEYS.MAINNET);
  }
  if (hasBnbTest) {
    networks.push(BNB_SWAP_NETWORK_KEYS.TESTNET);
  }

  return {networks, customNetworks};
}

/** EVM address used for on-chain reads (same key on all EVM rows). */
export function resolveBnbSwapWalletAddress(walletRows = [], fullWalletSlice = []) {
  const pick = rows => {
    if (!rows?.length) {
      return '';
    }
    const withAddr = rows.find(
      r => r?.walletaddress && String(r.walletaddress).trim() !== '',
    );
    if (withAddr) {
      return withAddr.walletaddress;
    }
    const withAlt = rows.find(
      r => r?.walletAddress && String(r.walletAddress).trim() !== '',
    );
    return withAlt?.walletAddress || '';
  };
  return pick(walletRows) || pick(fullWalletSlice) || '';
}

export function getSwapNetworkChainId(networkName) {
  if (networkName === BNB_SWAP_NETWORK_KEYS.TESTNET) {
    return WalletConstants.BnbTestnetNetwork;
  }
  if (networkName === BNB_SWAP_NETWORK_KEYS.MAINNET) {
    return WalletConstants.BnbNetwork;
  }
  if (networkName === 'ETH') {
    return WalletConstants.ETHNetwork;
  }
  return null;
}
