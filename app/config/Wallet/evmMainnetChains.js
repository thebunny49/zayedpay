/** Built-in EVM mainnet rows (same address on ETH, BNB, Polygon). */
export const EVM_MAINNET_SYMBOLS = ['ETH', 'BNB', 'MATIC'];

export function isEvmMainnetSymbol(symbol) {
  const s = String(symbol || '').toUpperCase();
  return EVM_MAINNET_SYMBOLS.includes(s);
}

export function isEvmMainnetWalletRow(item) {
  if (!item) {
    return false;
  }
  if (isEvmMainnetSymbol(item.currencySymbol)) {
    return true;
  }
  const evm = String(item.evmType || '').toUpperCase();
  return evm === 'ETH' || evm === 'BNB' || evm === 'MATIC' || evm === 'POLYGON';
}
