import {WalletConstants} from '../Wallet/WalletConstants';

/** Keys used in SwapHome network dropdown and routing. */
export const BNB_SWAP_NETWORK_KEYS = {
  MAINNET: 'BNB',
  TESTNET: 'BNB_TESTNET',
};

export const BNB_SWAP_NETWORKS = {
  [BNB_SWAP_NETWORK_KEYS.MAINNET]: {
    key: BNB_SWAP_NETWORK_KEYS.MAINNET,
    chainId: WalletConstants.BnbNetwork,
    rpc: WalletConstants.BNB_RPC,
    router: WalletConstants.BNBRouter,
    factory: WalletConstants.BNBFactory,
    wbnb: WalletConstants.BNB_WBNB,
    nativeSymbol: 'BNB',
    labelKey: 'swapScreen.networkBnbMainnet',
    displayName: 'BNB Smart Chain',
  },
  [BNB_SWAP_NETWORK_KEYS.TESTNET]: {
    key: BNB_SWAP_NETWORK_KEYS.TESTNET,
    chainId: WalletConstants.BnbTestnetNetwork,
    rpc: WalletConstants.BNB_TESTNET_RPC,
    router: WalletConstants.BNB_TESTNET_Router,
    factory: WalletConstants.BNB_TESTNET_Factory,
    wbnb: WalletConstants.BNB_TESTNET_WBNB,
    nativeSymbol: 'BNB',
    labelKey: 'swapScreen.networkBnbTestnet',
    displayName: 'BNB Smart Chain Testnet',
  },
};

let activeKey = BNB_SWAP_NETWORK_KEYS.MAINNET;

export function setActiveBnbSwapNetwork(key) {
  if (BNB_SWAP_NETWORKS[key]) {
    activeKey = key;
  }
}

export function getActiveBnbSwapNetwork() {
  return (
    BNB_SWAP_NETWORKS[activeKey] ||
    BNB_SWAP_NETWORKS[BNB_SWAP_NETWORK_KEYS.MAINNET]
  );
}

export function getBnbSwapNetwork(key) {
  return BNB_SWAP_NETWORKS[key];
}

export function isBnbSwapNetworkKey(networkName) {
  return (
    networkName === BNB_SWAP_NETWORK_KEYS.MAINNET ||
    networkName === BNB_SWAP_NETWORK_KEYS.TESTNET
  );
}
