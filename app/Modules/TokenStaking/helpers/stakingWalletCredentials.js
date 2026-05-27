import {getEvmWalletEntry} from '../../../Global/Helper/activateWalletForConnect';

/** Resolve signing credentials for staking from Redux wallet list + index. */
export function getStakingCredentials(walletList, walletIndex) {
  const wallet = walletList?.[walletIndex];
  const entry = getEvmWalletEntry(wallet);
  if (!entry?.privKey || !entry?.walletaddress) {
    return {ok: false, address: null, privKey: null};
  }
  return {
    ok: true,
    address: entry.walletaddress,
    privKey: entry.privKey,
  };
}
