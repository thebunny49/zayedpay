/** Max APY across all plans for a token pool. */
export function getPoolMaxApy(plans) {
  const values = (plans || [])
    .map(p => Number(p?.apyPercentage))
    .filter(v => Number.isFinite(v) && v > 0);
  if (!values.length) {
    return null;
  }
  return Math.max(...values);
}

/** Human lockup label from active-plans durations. */
export function formatPoolLockupLabel(plans, t) {
  if (!plans?.length) {
    return '—';
  }

  const years = [
    ...new Set(plans.map(p => Number(p?.durationYears ?? 0))),
  ].sort((a, b) => a - b);

  if (years.length === 1 && years[0] === 0) {
    return t('tokenStaking.api.bundlePlan');
  }

  const positive = years.filter(y => y > 0);
  if (!positive.length) {
    return t('tokenStaking.api.bundlePlan');
  }

  if (positive.length === 1) {
    return t('tokenStaking.api.yearsLock', {count: positive[0]});
  }

  const min = positive[0];
  const max = positive[positive.length - 1];
  return t('tokenStaking.api.lockupRange', {min, max});
}

/** Network label from enriched pool / active-tokens metadata. */
export function resolvePoolNetworkLabel(token) {
  const raw = String(token?.networkLabel || '').trim();
  const lower = raw.toLowerCase();
  if (
    raw &&
    lower !== 'unknown' &&
    lower !== 'n/a' &&
    lower !== 'na' &&
    lower !== '-' &&
    lower !== '--'
  ) {
    if (lower.includes('binance') || lower.includes('bsc') || lower.includes('bnb')) {
      return 'BSC';
    }
    if (lower.includes('polygon') || lower.includes('matic') || lower === 'pol') {
      return 'Polygon';
    }
    if (lower.includes('ethereum') || lower === 'eth') {
      return 'Ethereum';
    }
    if (lower.includes('tron') || lower === 'trx') {
      return 'Tron';
    }
    if (lower.includes('avax') || lower.includes('avalanche')) {
      return 'Avalanche';
    }
    return raw;
  }

  const type = String(token?.tokenType || '').toUpperCase();
  const evm = String(token?.evmType || '').toUpperCase();
  if (evm === 'BNB' || evm === 'BSC') {
    return 'BSC';
  }
  if (evm === 'ETH') {
    return 'Ethereum';
  }
  if (evm === 'MATIC' || evm === 'POL') {
    return 'Polygon';
  }
  if (evm === 'TRX') {
    return 'Tron';
  }
  if (evm === 'AVAX') {
    return 'Avalanche';
  }
  if (type === 'BEP20') {
    return 'BSC';
  }
  if (type === 'ERC20') {
    return 'Ethereum';
  }
  if (type === 'TRC20') {
    return 'Tron';
  }

  return '—';
}
