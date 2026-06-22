/** Map admin-wallet network label to wallet tokenType used for transfers. */
export function resolveStakingTokenType(adminWallet) {
  const network = String(adminWallet?.network || '').toLowerCase();
  if (network.includes('tron')) {
    return 'TRC20';
  }
  if (
    network.includes('bsc') ||
    network.includes('bnb') ||
    network.includes('binance')
  ) {
    return 'BEP20';
  }
  return 'ERC20';
}

export function normalizeContractAddress(address) {
  return String(address || '')
    .trim()
    .toLowerCase();
}

/** Network aliases used to match backend admin-wallet rows (BSC, Ethereum, …). */
export function resolveAdminNetworkAliases(pool) {
  const tokenType = String(pool?.tokenType || '').toUpperCase();
  const networkLabel = String(pool?.networkLabel || '').toLowerCase();
  const evmType = String(pool?.evmType || '').toLowerCase();

  if (networkLabel.includes('polygon') || evmType === 'matic') {
    return ['polygon', 'matic'];
  }
  if (tokenType === 'TRC20' || networkLabel.includes('tron')) {
    return ['tron', 'trx'];
  }
  if (
    tokenType === 'ERC20' ||
    networkLabel.includes('ethereum') ||
    networkLabel.includes('eth')
  ) {
    return ['ethereum', 'eth'];
  }
  return ['bsc', 'bnb', 'binance'];
}

export function pickAdminWalletForPool(wallets, pool) {
  const list = Array.isArray(wallets) ? wallets : wallets ? [wallets] : [];
  if (!list.length) {
    return null;
  }
  const aliases = resolveAdminNetworkAliases(pool);
  return (
    list.find(wallet => {
      const network = String(wallet?.network || '').toLowerCase();
      return aliases.some(alias => network.includes(alias));
    }) || null
  );
}

/** Match on-chain transfer rounding before submit-stake verification. */
export function normalizeStakeAmountForApi(amount, decimals = 18) {
  const num = parseFloat(String(amount || '').replace(/,/g, '.'));
  if (!Number.isFinite(num) || num <= 0) {
    return null;
  }
  const scale = Math.min(Math.max(Number(decimals) || 18, 0), 18);
  return parseFloat(num.toFixed(scale));
}

export function isRetryableStakeSubmitError(message) {
  const err = String(message || '').toLowerCase();
  if (!err) {
    return false;
  }
  if (
    err.includes('mismatch') ||
    err.includes('already exists') ||
    err.includes('invalid') ||
    err.includes('inactive') ||
    err.includes('required') ||
    err.includes('sender address')
  ) {
    return false;
  }
  return (
    err.includes('not found') ||
    err.includes('verification failed') ||
    err.includes('on-chain') ||
    err.includes('insufficient confirmations') ||
    err.includes('confirmations') ||
    err.includes('gateway time-out') ||
    err.includes('gateway timeout') ||
    err.includes('origin_gateway_timeout') ||
    err.includes('timed out')
  );
}

export function formatStakingVerifyError(message) {
  const err = String(message || '').trim();
  if (!err) {
    return 'Staking registration failed. Please try again.';
  }
  const lower = err.toLowerCase();
  if (lower.includes('not found on any supported')) {
    return 'Transaction is still confirming. Wait a moment and contact support if tokens were sent.';
  }
  if (lower.includes('amount mismatch')) {
    return 'Amount verification failed. Use the exact amount sent on-chain.';
  }
  if (lower.includes('sender address mismatch')) {
    return 'Wallet address does not match the on-chain sender.';
  }
  if (lower.includes('admin wallet not found') || lower.includes('transfer event')) {
    return 'Transfer was not sent to the correct staking deposit wallet.';
  }
  if (lower.includes('transaction failed on-chain')) {
    return 'On-chain transfer failed. Stake was not registered.';
  }
  if (lower.includes('on-chain verification failed')) {
    return 'On-chain verification failed. Ensure transfer completed to the correct network.';
  }
  if (
    lower.includes('gateway time-out') ||
    lower.includes('gateway timeout') ||
    lower.includes('origin_gateway_timeout') ||
    lower.includes('timed out')
  ) {
    return 'Server is taking too long to verify the stake. Transfer may be successful; please wait 1-2 minutes and refresh staking positions.';
  }
  return err;
}
