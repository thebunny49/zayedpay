/**
 * Resolves the EVM address used for WalletConnect session approval.
 */
export const resolveEvmConnectAddress = (walletDetails, selectedWalletIndex) => {
  const wallet = walletDetails?.[selectedWalletIndex];
  if (!Array.isArray(wallet)) {
    return global.walletAddressForConnectWallet || null;
  }

  const enabledEvm = wallet.find(
    item =>
      item?.enabledStatus !== false &&
      (item?.tokenType === 'ERC20' || item?.tokenType === 'BEP20') &&
      item?.walletaddress,
  );

  if (enabledEvm?.walletaddress) {
    return enabledEvm.walletaddress;
  }

  const anyWithAddress = wallet.find(item => item?.walletaddress);
  return anyWithAddress?.walletaddress || global.walletAddressForConnectWallet || null;
};
