import {WalletConstants} from './WalletConstants';

/** Built-in mainnet chain IDs (default wallet rows). */
export const DEFAULT_CHAIN_IDS = {
  ETH: 1,
  BNB: 56,
  MATIC: 137,
  AVAX: 43114,
  ARB: 42161,
  OP: 10,
  BASE: 8453,
};

const DEFAULT_NATIVE_NAMES = {
  ETH: 'ethereum',
  BNB: 'bnb smart chain',
  MATIC: 'polygon',
};

/** Unique evmType for user-added networks (avoids overriding mainnet ETH/BNB/MATIC). */
export function buildCustomNetworkEvmType(chainId) {
  const id = parseInt(chainId, 10);
  if (!Number.isFinite(id) || id <= 0) {
    return `CNET_${Date.now()}`;
  }
  return `CNET_${id}`;
}

export function isCustomNetworkEvmType(evmType) {
  return String(evmType || '').startsWith('CNET_');
}

export function chainIdFromCustomEvmType(evmType) {
  if (!isCustomNetworkEvmType(evmType)) {
    return null;
  }
  const id = parseInt(String(evmType).replace('CNET_', ''), 10);
  return Number.isFinite(id) && id > 0 ? id : null;
}

export function getNetworkLookupName(item) {
  return (
    item?.networkName ||
    item?.networkCurrencyName ||
    item?.currencyName ||
    ''
  ).trim();
}

export function isPolygonLikeToken(item, customNetworks = []) {
  const evm = String(item?.evmType || '').toUpperCase();
  const sym = String(item?.currencySymbol || '').toUpperCase();
  const name = getNetworkLookupName(item).toLowerCase();
  if (
    evm === 'MATIC' ||
    evm === 'POLYGON' ||
    sym === 'MATIC' ||
    sym === 'POL' ||
    name.includes('polygon')
  ) {
    return true;
  }

  // Do not call resolveChainIdForToken here — it calls isPolygonLikeToken (infinite loop).
  const custom = findCustomNetworkForToken(item, customNetworks);
  if (custom?.chainId != null) {
    const id = parseInt(custom.chainId, 10);
    if (id === DEFAULT_CHAIN_IDS.MATIC) {
      return item?.tokenType === 'ERC20' || sym === 'MATIC';
    }
    return false;
  }

  if (item?.chainId != null) {
    const id = parseInt(item.chainId, 10);
    if (id === DEFAULT_CHAIN_IDS.MATIC) {
      return item?.tokenType === 'ERC20' || sym === 'MATIC';
    }
  }

  return false;
}

export function findCustomNetworkForToken(item, customNetworks = []) {
  const networks = Array.isArray(customNetworks) ? customNetworks : [];
  const evmType = item?.evmType;
  const networkName = getNetworkLookupName(item);

  if (isCustomNetworkEvmType(evmType)) {
    const byEvm = networks.find(n => n?.evmType === evmType);
    if (byEvm) {
      return byEvm;
    }
  }

  if (networkName) {
    const exact = networks.find(
      n =>
        n?.isCustomNetwork &&
        n?.currencyName === networkName &&
        (!evmType || n?.evmType === evmType),
    );
    if (exact) {
      return exact;
    }
  }

  if (item?.chainId != null) {
    const chainId = parseInt(item.chainId, 10);
    if (Number.isFinite(chainId) && chainId > 0) {
      const byChain = networks.find(
        n =>
          n?.isCustomNetwork && parseInt(n?.chainId, 10) === chainId,
      );
      if (byChain) {
        return byChain;
      }
    }
  }

  return null;
}

export function isArbitrumLikeToken(item, customNetworks = []) {
  const evm = String(item?.evmType || '').toUpperCase();
  const name = getNetworkLookupName(item).toLowerCase();
  if (evm === 'ARB' || evm === 'ARBITRUM' || name.includes('arbitrum')) {
    return item?.tokenType === 'ERC20' || evm === 'ARB' || evm === 'ARBITRUM';
  }

  const custom = findCustomNetworkForToken(item, customNetworks);
  if (custom?.chainId != null) {
    const id = parseInt(custom.chainId, 10);
    if (id === DEFAULT_CHAIN_IDS.ARB) {
      return true;
    }
  }

  if (item?.chainId != null) {
    const id = parseInt(item.chainId, 10);
    if (id === DEFAULT_CHAIN_IDS.ARB) {
      return true;
    }
  }

  return false;
}

export function isOptimismLikeToken(item, customNetworks = []) {
  const evm = String(item?.evmType || '').toUpperCase();
  const name = getNetworkLookupName(item).toLowerCase();
  if (evm === 'OP' || evm === 'OPTIMISM' || name.includes('optimism')) {
    return item?.tokenType === 'ERC20' || evm === 'OP' || evm === 'OPTIMISM';
  }

  const custom = findCustomNetworkForToken(item, customNetworks);
  if (custom?.chainId != null && parseInt(custom.chainId, 10) === DEFAULT_CHAIN_IDS.OP) {
    return true;
  }
  if (item?.chainId != null && parseInt(item.chainId, 10) === DEFAULT_CHAIN_IDS.OP) {
    return true;
  }
  return false;
}

export function isBaseLikeToken(item, customNetworks = []) {
  const evm = String(item?.evmType || '').toUpperCase();
  const name = getNetworkLookupName(item).toLowerCase();
  if (evm === 'BASE' || name.includes('base')) {
    return item?.tokenType === 'ERC20' || evm === 'BASE';
  }

  const custom = findCustomNetworkForToken(item, customNetworks);
  if (custom?.chainId != null && parseInt(custom.chainId, 10) === DEFAULT_CHAIN_IDS.BASE) {
    return true;
  }
  if (item?.chainId != null && parseInt(item.chainId, 10) === DEFAULT_CHAIN_IDS.BASE) {
    return true;
  }
  return false;
}

/** RPC + explorer endpoints for a resolved chain id (Etherscan V2 uses chainid). */
export function getChainExplorerConfig(chainId) {
  const id = parseInt(chainId, 10);
  if (!Number.isFinite(id) || id <= 0) {
    return null;
  }

  switch (id) {
    case DEFAULT_CHAIN_IDS.ETH:
      return {
        rpcUrl: WalletConstants.ETH_RPC,
        curApiUrl: WalletConstants.ETHERSCAN_API,
        tokenApiUrl: WalletConstants.ETHERSCAN_API_TOKEN,
        explorerURL: WalletConstants.ETH_EXPLORER,
        chainId: id,
      };
    case DEFAULT_CHAIN_IDS.BNB:
      return {
        rpcUrl: WalletConstants.BNB_RPC,
        curApiUrl: WalletConstants.BSCSCAN_API,
        tokenApiUrl: WalletConstants.BSCSCAN_API_TOKEN,
        explorerURL: WalletConstants.BSC_EXPLORER,
        chainId: id,
      };
    case DEFAULT_CHAIN_IDS.MATIC:
      return {
        rpcUrl: WalletConstants.MATIC_RPC,
        curApiUrl: WalletConstants.MATIC_API,
        tokenApiUrl: WalletConstants.MATIC_API_TOKEN,
        explorerURL: WalletConstants.MATIC_EXPLORER,
        chainId: id,
      };
    case DEFAULT_CHAIN_IDS.AVAX:
      return {
        rpcUrl: WalletConstants.AVAX_RPC,
        curApiUrl: WalletConstants.AVAX_API,
        tokenApiUrl: WalletConstants.AVAX_API_TOKEN,
        explorerURL: WalletConstants.AVAX_EXPLORER,
        chainId: id,
      };
    case DEFAULT_CHAIN_IDS.ARB:
      return {
        rpcUrl: WalletConstants.ARB_RPC,
        curApiUrl: '',
        tokenApiUrl: '',
        explorerURL: WalletConstants.ARB_EXPLORER,
        chainId: id,
      };
    case DEFAULT_CHAIN_IDS.OP:
      return {
        rpcUrl: WalletConstants.OP_RPC,
        curApiUrl: '',
        tokenApiUrl: '',
        explorerURL: WalletConstants.OP_EXPLORER,
        chainId: id,
      };
    case DEFAULT_CHAIN_IDS.BASE:
      return {
        rpcUrl: WalletConstants.BASE_RPC,
        curApiUrl: '',
        tokenApiUrl: '',
        explorerURL: WalletConstants.BASE_EXPLORER,
        chainId: id,
      };
    default:
      return {
        rpcUrl: '',
        curApiUrl: '',
        tokenApiUrl: '',
        explorerURL: '',
        chainId: id,
      };
  }
}

export function isDefaultMainnetNative(item) {
  if (String(item?.contractAddress || '').trim() !== '') {
    return false;
  }
  const sym = String(item?.currencySymbol || '').toUpperCase();
  const evm = String(item?.evmType || '').toUpperCase();
  const name = String(item?.currencyName || '').toLowerCase();

  if (sym === 'ETH' && evm === 'ETH' && name === DEFAULT_NATIVE_NAMES.ETH) {
    return true;
  }
  if (
    sym === 'BNB' &&
    evm === 'BNB' &&
    (name === DEFAULT_NATIVE_NAMES.BNB || name.includes('smart chain'))
  ) {
    return true;
  }
  if (
    sym === 'MATIC' &&
    evm === 'MATIC' &&
    (name === DEFAULT_NATIVE_NAMES.MATIC || name.includes('polygon'))
  ) {
    return true;
  }
  if (sym === 'BTC' && item?.tokenType === 'BTC') {
    return true;
  }
  if (sym === 'TRX' && item?.tokenType === 'TRC20' && !isCustomNetworkEvmType(evm)) {
    return true;
  }
  return false;
}

export function isTestnetToken(item, customNetworks = []) {
  if (item?.isTestnet === true) {
    return true;
  }
  const custom = findCustomNetworkForToken(item, customNetworks);
  return custom?.isTestnet === true;
}

/** Native coin on a user-added EVM network (empty contract, custom evmType). */
export function isCustomNetworkNative(item) {
  if (String(item?.contractAddress || '').trim() !== '') {
    return false;
  }
  if (isDefaultMainnetNative(item)) {
    return false;
  }
  const type = item?.tokenType;
  if (type !== 'ERC20' && type !== 'BEP20') {
    return false;
  }
  return isCustomNetworkEvmType(item?.evmType);
}

export function resolveChainIdForToken(item, customNetworks = []) {
  const custom = findCustomNetworkForToken(item, customNetworks);
  if (custom?.chainId != null) {
    const id = parseInt(custom.chainId, 10);
    if (Number.isFinite(id) && id > 0) {
      return id;
    }
  }

  const fromEvm = chainIdFromCustomEvmType(item?.evmType);
  if (fromEvm) {
    return fromEvm;
  }

  if (item?.chainId != null) {
    const id = parseInt(item.chainId, 10);
    if (Number.isFinite(id) && id > 0) {
      return id;
    }
  }

  if (isPolygonLikeToken(item, customNetworks)) {
    return DEFAULT_CHAIN_IDS.MATIC;
  }

  if (isArbitrumLikeToken(item, customNetworks)) {
    return DEFAULT_CHAIN_IDS.ARB;
  }

  if (isOptimismLikeToken(item, customNetworks)) {
    return DEFAULT_CHAIN_IDS.OP;
  }

  if (isBaseLikeToken(item, customNetworks)) {
    return DEFAULT_CHAIN_IDS.BASE;
  }

  if (item?.tokenType === 'BEP20' || item?.evmType === 'BNB') {
    return DEFAULT_CHAIN_IDS.BNB;
  }
  if (item?.tokenType === 'ERC20' || item?.evmType === 'ETH') {
    return DEFAULT_CHAIN_IDS.ETH;
  }
  if (item?.tokenType === 'BTC') {
    return 2;
  }
  if (item?.tokenType === 'TRC20') {
    return 79;
  }
  return DEFAULT_CHAIN_IDS.ETH;
}

/**
 * Stable key for grouping multicall batches by RPC endpoint.
 */
export function getRpcGroupKey(item, customNetworks = []) {
  const custom = findCustomNetworkForToken(item, customNetworks);
  if (custom?.rpcUrl) {
    return `custom:${custom.rpcUrl}`;
  }

  const chainId = resolveChainIdForToken(item, customNetworks);
  if (chainId === WalletConstants.BnbTestnetNetwork) {
    return `testnet:bnb:${WalletConstants.BNB_TESTNET_RPC}`;
  }
  if (chainId === DEFAULT_CHAIN_IDS.MATIC || isPolygonLikeToken(item, customNetworks)) {
    return `mainnet:matic:${WalletConstants.MATIC_RPC}`;
  }
  if (item?.tokenType === 'BEP20' || item?.evmType === 'BNB') {
    return `mainnet:bnb:${WalletConstants.BNB_RPC}`;
  }
  return `mainnet:eth:${WalletConstants.ETH_RPC}`;
}
