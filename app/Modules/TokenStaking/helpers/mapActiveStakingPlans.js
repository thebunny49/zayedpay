const POOL_ACCENTS = [
  {accent: '#0459BA', accentSoft: '#E8F1FF'},
  {accent: '#6B7CFF', accentSoft: '#EEF1FF'},
  {accent: '#F0B90B', accentSoft: '#FFF7DD'},
  {accent: '#8247E5', accentSoft: '#F1E9FF'},
  {accent: '#16A34A', accentSoft: '#DCFCE7'},
];

/** Known staking tokens when active-tokens API omits them (e.g. SRN). */
const KNOWN_STAKING_TOKENS = {
  '0xb2ffd1b3b48d6913d8d76062cae30708d2a16e62': {
    tokenType: 'BEP20',
    evmType: 'BNB',
    networkLabel: 'BSC',
  },
};

function pickFirstValue(obj, keys) {
  for (const key of keys) {
    const value = obj?.[key];
    if (value != null && String(value).trim() !== '') {
      return value;
    }
  }
  return '';
}

function normalizeTokenType(value) {
  const type = String(value || '').trim().toUpperCase();
  if (!type) {
    return null;
  }
  if (type.includes('BEP20') || type === 'BSC' || type === 'BNB') {
    return 'BEP20';
  }
  if (type.includes('ERC20') || type === 'ETH' || type === 'ETHEREUM') {
    return 'ERC20';
  }
  if (type.includes('TRC20') || type === 'TRX' || type === 'TRON') {
    return 'TRC20';
  }
  return type;
}

function normalizeEvmType(value) {
  const evm = String(value || '').trim().toUpperCase();
  if (!evm) {
    return null;
  }
  if (evm === 'BSC') {
    return 'BNB';
  }
  if (evm === 'ETHEREUM') {
    return 'ETH';
  }
  if (evm === 'TRON') {
    return 'TRX';
  }
  return evm;
}

function normalizeNetworkLabel(value) {
  const label = String(value || '').trim();
  if (!label) {
    return null;
  }
  const lower = label.toLowerCase();
  if (lower.includes('binance') || lower.includes('bsc') || lower.includes('bnb')) {
    return 'BSC';
  }
  if (lower.includes('ethereum') || lower === 'eth') {
    return 'Ethereum';
  }
  if (lower.includes('polygon') || lower.includes('matic') || lower === 'pol') {
    return 'Polygon';
  }
  if (lower.includes('tron') || lower === 'trx') {
    return 'Tron';
  }
  if (lower.includes('avax') || lower.includes('avalanche')) {
    return 'Avalanche';
  }
  return label;
}

function formatPlanFromApi(plan, index) {
  const apy = Number(plan?.apyPercentage ?? 0);
  const years = Number(plan?.durationYears ?? 0);
  return {
    planId: plan?.planId,
    planType: index + 1,
    durationYears: years,
    apyPercentage: apy,
    apyLabel: `${apy}%`,
    isBundle: years === 0,
    apyDetails: plan?.apyDetails || null,
  };
}

function mapApiToken(row, index) {
  const plans = (row?.plans || []).map(formatPlanFromApi);
  const symbol = row?.currencySymbol || row?.tokenName || '';
  const name = row?.tokenName || row?.currencySymbol || '';
  const contractAddress = row?.contractAddress || '';
  const contractKey = contractAddress.toLowerCase();
  const known = KNOWN_STAKING_TOKENS[contractKey];
  const apiTokenType = normalizeTokenType(
    pickFirstValue(row, ['tokenType', 'token_type', 'type', 'networkType']),
  );
  const apiEvmType = normalizeEvmType(
    pickFirstValue(row, ['evmType', 'evm_type', 'network', 'chain']),
  );
  const apiNetworkLabel = normalizeNetworkLabel(
    pickFirstValue(row, [
      'networkLabel',
      'network_label',
      'network',
      'networkName',
      'chainName',
      'blockchain',
    ]),
  );
  const palette = POOL_ACCENTS[index % POOL_ACCENTS.length];
  const hasIdentity = !!(symbol || name);
  const maxApyPercent = plans.reduce(
    (max, p) => Math.max(max, Number(p.apyPercentage) || 0),
    0,
  );

  return {
    id: row?.tokenId || contractAddress || `api-${index}`,
    symbol: symbol || `PLAN-${index + 1}`,
    name: name || symbol || `PLAN-${index + 1}`,
    contractAddress,
    decimals: row?.decimals ?? 18,
    tokenId: row?.tokenId || null,
    tokenType: known?.tokenType || apiTokenType || null,
    evmType: known?.evmType || apiEvmType || null,
    networkLabel: known?.networkLabel || apiNetworkLabel || null,
    minStakeAmount:
      row?.minStakeAmount ?? row?.minimumStake ?? row?.minStake ?? 1,
    maxApyPercent: maxApyPercent > 0 ? maxApyPercent : null,
    plans,
    stakeEnabled: hasIdentity && plans.length > 0 && !!contractAddress,
    accent: palette.accent,
    accentSoft: palette.accentSoft,
  };
}

export function mergeStakingPools(apiRows) {
  const rows = Array.isArray(apiRows) ? apiRows : [];
  return rows.filter(row => row?.plans?.length).map(mapApiToken);
}

export function computeAverageApy(pools) {
  const apyValues = (pools || [])
    .flatMap(p => (p.plans || []).map(plan => plan.apyPercentage))
    .filter(v => Number.isFinite(v) && v > 0);
  if (!apyValues.length) {
    return 0;
  }
  const sum = apyValues.reduce((a, b) => a + b, 0);
  return sum / apyValues.length;
}

export function findPoolById(pools, poolId) {
  return (pools || []).find(p => p.id === poolId);
}
