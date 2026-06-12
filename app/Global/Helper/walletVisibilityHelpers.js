'use strict';

export const getWalletMeta = wallet => wallet?.[0] || {};

export const isWalletHidden = wallet => getWalletMeta(wallet).isHidden === true;

export const isWalletLocked = wallet => getWalletMeta(wallet).isWalletLocked === true;

export const countVisibleWallets = walletList =>
  (walletList || []).filter(wallet => !isWalletHidden(wallet)).length;

export const findFirstVisibleWalletIndex = (walletList, excludeIndex = -1) => {
  if (!Array.isArray(walletList)) {
    return 0;
  }
  for (let i = 0; i < walletList.length; i += 1) {
    if (i === excludeIndex) {
      continue;
    }
    if (!isWalletHidden(walletList[i])) {
      return i;
    }
  }
  return 0;
};
