import {setWalletIndex} from '../../Redux/Actions/walletDetailsAction';

/**
 * Finds the EVM signing entry (ETH/BNB) for a wallet slot.
 */
export const getEvmWalletEntry = wallet => {
  if (!Array.isArray(wallet)) {
    return null;
  }

  const enabledEvm = wallet.find(
    item =>
      item?.enabledStatus !== false &&
      (item?.tokenType === 'ERC20' || item?.tokenType === 'BEP20') &&
      item?.walletaddress &&
      item?.privKey,
  );
  if (enabledEvm) {
    return enabledEvm;
  }

  return (
    wallet.find(
      item =>
        (item?.tokenType === 'ERC20' || item?.tokenType === 'BEP20') &&
        item?.walletaddress &&
        item?.privKey,
    ) || null
  );
};

/**
 * Activates a wallet slot for WalletConnect (Redux index + signing globals).
 */
export const activateWalletForConnect = (walletDetails, index, dispatch) => {
  const entry = getEvmWalletEntry(walletDetails?.[index]);
  if (!entry?.walletaddress || !entry?.privKey) {
    return {ok: false, address: null};
  }

  global.walletAddressForConnectWallet = entry.walletaddress;
  global.privatKeyForConnectWallet = entry.privKey;

  if (dispatch) {
    dispatch(setWalletIndex(index));
  }

  return {ok: true, address: entry.walletaddress};
};
