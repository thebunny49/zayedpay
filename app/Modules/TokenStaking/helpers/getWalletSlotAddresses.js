/** Collect unique on-chain addresses from a wallet slot (EVM, Tron, etc.). */
export function getWalletSlotAddresses(walletList, walletIndex) {
  const wallet = walletList?.[walletIndex];
  if (!Array.isArray(wallet)) {
    return [];
  }
  const seen = new Set();
  const addresses = [];
  wallet.forEach(row => {
    const addr = String(row?.walletaddress || '').trim();
    if (!addr) {
      return;
    }
    const key = addr.toLowerCase();
    if (seen.has(key)) {
      return;
    }
    seen.add(key);
    addresses.push(addr);
  });
  return addresses;
}
