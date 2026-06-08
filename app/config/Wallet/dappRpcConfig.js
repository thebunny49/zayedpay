/**
 * DApp browser RPC — mainnet URLs (matches chainId 1 / 56 in Web3Browser inject).
 */
export const DAPP_RPC_URLS = {
  ETH: 'https://ethereum.publicnode.com',
  BNB: 'https://bsc-dataseed1.binance.org/',
  MATIC: 'https://polygon-rpc.com',
};

/** chainId → DApp browser network key */
export const DAPP_CHAIN_ID_TO_NETWORK = {
  1: 'ETH',
  56: 'BNB',
  137: 'MATIC',
};

/** Deep links DApps open when user picks Trust/MetaMask/etc. — use in-app wallet instead. */
export const isExternalWalletDeepLink = url => {
  if (!url || typeof url !== 'string') {
    return false;
  }
  const lower = url.toLowerCase().trim();
  return (
    lower.startsWith('trust:') ||
    lower.startsWith('metamask:') ||
    lower.startsWith('wc:') ||
    lower.startsWith('cbwallet:') ||
    lower.startsWith('rainbow:') ||
    lower.startsWith('zerion:') ||
    lower.startsWith('tpoutside:') ||
    lower.startsWith('phantom:') ||
    lower.startsWith('intent:') ||
    lower.includes('link.trustwallet.com') ||
    lower.includes('metamask.app.link')
  );
};

/** WebView can only load normal web pages — anything else shows ERR_UNKNOWN_URL_SCHEME on Android. */
export const isAllowedDappNavigationUrl = url => {
  if (!url || typeof url !== 'string') {
    return false;
  }
  const lower = url.toLowerCase().trim();
  return (
    lower.startsWith('https://') ||
    lower.startsWith('http://') ||
    lower.startsWith('about:') ||
    lower.startsWith('data:')
  );
};

export const shouldBlockDappNavigation = url => {
  if (!url || typeof url !== 'string') {
    return false;
  }
  const lower = url.toLowerCase().trim();
  if (!lower || lower === 'about:blank') {
    return false;
  }
  return isExternalWalletDeepLink(url) || !isAllowedDappNavigationUrl(url);
};
