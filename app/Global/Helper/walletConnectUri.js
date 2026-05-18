/**
 * WalletConnect v2 pairing URIs always use the wc: scheme.
 */
export const isWalletConnectUri = value => {
  if (!value || typeof value !== 'string') {
    return false;
  }
  return value.trim().startsWith('wc:');
};
