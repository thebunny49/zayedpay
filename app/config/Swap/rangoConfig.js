import {BNB_SWAP_NETWORK_KEYS} from './bnbSwapConfig';
import {WalletConstants} from '../Wallet/WalletConstants';

/** Rango Basic API / rango-sdk-basic — https://github.com/rango-exchange/rango-sdk */
export const RANGO_API_BASE = 'https://api.rango.exchange/basic';

export const POLYGON_SWAP_NETWORK_KEY = 'POLYGON';

/** Map app network keys to Rango blockchain ids (see Rango meta API). */
export const RANGO_BLOCKCHAIN_BY_NETWORK = {
  ETH: 'ETH',
  [BNB_SWAP_NETWORK_KEYS.MAINNET]: 'BSC',
  [BNB_SWAP_NETWORK_KEYS.TESTNET]: null,
  [POLYGON_SWAP_NETWORK_KEY]: 'POLYGON',
};

export function isRangoSupportedForNetwork(networkName) {
  return Boolean(RANGO_BLOCKCHAIN_BY_NETWORK[networkName]);
}

export function buildRangoRequestedAsset(networkName, symbol, contractAddress) {
  const blockchain = RANGO_BLOCKCHAIN_BY_NETWORK[networkName];
  if (!blockchain) {
    return null;
  }
  const sym = String(symbol || '').trim().toUpperCase();
  const isNative =
    sym === 'BNB' ||
    sym === 'ETH' ||
    sym === 'MATIC' ||
    sym === 'POL' ||
    sym === 'TBNB' ||
    !String(contractAddress || '').trim();
  if (isNative) {
    return {
      blockchain,
      address: null,
      symbol: sym === 'TBNB' ? 'BNB' : sym,
    };
  }
  return {
    blockchain,
    address: String(contractAddress).trim(),
    symbol: sym,
  };
}

export function buildRangoAssetId(networkName, symbol, contractAddress) {
  const blockchain = RANGO_BLOCKCHAIN_BY_NETWORK[networkName];
  if (!blockchain) {
    return null;
  }
  const sym = String(symbol || '').trim().toUpperCase();
  const isNative =
    sym === 'BNB' ||
    sym === 'ETH' ||
    sym === 'MATIC' ||
    sym === 'POL' ||
    sym === 'TBNB' ||
    !String(contractAddress || '').trim();
  if (isNative) {
    const nativeSym = sym === 'TBNB' ? 'BNB' : sym;
    return `${blockchain}.${nativeSym}`;
  }
  const addr = String(contractAddress || '').trim();
  return `${blockchain}--${addr}`;
}

/** Docs sample key — low rate limit; often returns 403 on production/mobile traffic. */
export const RANGO_DOCS_TEST_API_KEY = 'c6381a79-2817-4602-83bf-6a641a409e32';

export function getRangoApiKey() {
  const raw = String(WalletConstants.rangoApiKey || '').trim();
  if (!raw || raw.startsWith('http')) {
    return '';
  }
  return raw;
}

export function isRangoConfigured() {
  return getRangoApiKey().length > 0;
}

export function isRangoDocsTestKey() {
  return getRangoApiKey() === RANGO_DOCS_TEST_API_KEY;
}

export function rangoAssetToString(asset) {
  if (!asset?.blockchain) {
    return '';
  }
  const sym = asset.symbol ? `.${asset.symbol}` : '';
  const addr = asset.address ? `--${asset.address}` : '';
  return `${asset.blockchain}${sym}${addr}`;
}
