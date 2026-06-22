import {getEvmWalletEntry} from '../../../Global/Helper/activateWalletForConnect';

/** First usable signing row in a wallet slot (EVM or Tron). */
export function getWalletSignEntry(wallet) {
  const evm = getEvmWalletEntry(wallet);
  if (evm?.privKey && evm?.walletaddress) {
    return evm;
  }
  if (!Array.isArray(wallet)) {
    return null;
  }
  return (
    wallet.find(
      row =>
        row?.tokenType === 'TRC20' &&
        row?.enabledStatus !== false &&
        row?.privKey &&
        row?.walletaddress,
    ) ||
    wallet.find(
      row => row?.tokenType === 'TRC20' && row?.privKey && row?.walletaddress,
    ) ||
    null
  );
}

export function walletSlotCanStake(wallet) {
  return Boolean(getWalletSignEntry(wallet));
}

/** Resolve signing credentials for staking from Redux wallet list + index. */
export function getStakingCredentials(walletList, walletIndex) {
  const wallet = walletList?.[walletIndex];
  const entry = getWalletSignEntry(wallet);
  if (!entry?.privKey || !entry?.walletaddress) {
    return {ok: false, address: null, privKey: null};
  }
  return {
    ok: true,
    address: entry.walletaddress,
    privKey: entry.privKey,
    tokenType: entry.tokenType,
  };
}
