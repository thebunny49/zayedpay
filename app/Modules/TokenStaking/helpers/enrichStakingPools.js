import {normalizeContractAddress} from './resolveStakingNetwork';

const KNOWN_STAKING_TOKENS = {
  '0xb2ffd1b3b48d6913d8d76062cae30708d2a16e62': {
    tokenType: 'BEP20',
    evmType: 'BNB',
    networkLabel: 'BSC',
  },
};

function networkLabelFromTokenType(tokenType, evmType) {
  const type = String(tokenType || '').toUpperCase();
  const evm = String(evmType || '').toUpperCase();
  if (evm === 'MATIC' || evm === 'POL' || type === 'POLYGON') {
    return 'Polygon';
  }
  if (evm === 'AVAX' || evm === 'AVALANCHE') {
    return 'Avalanche';
  }
  if (evm === 'BNB' || evm === 'BSC' || type === 'BSC') {
    return 'BSC';
  }
  if (evm === 'ETH' || evm === 'ETHEREUM') {
    return 'Ethereum';
  }
  if (evm === 'TRX' || evm === 'TRON') {
    return 'Tron';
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
  return null;
}

function normalizeNetworkLabel(value) {
  const raw = String(value || '').trim();
  if (!raw) {
    return '';
  }
  const lower = raw.toLowerCase();
  if (
    lower === 'unknown' ||
    lower === 'n/a' ||
    lower === 'na' ||
    lower === '-' ||
    lower === '--'
  ) {
    return '';
  }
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

/** Keep transfer metadata; card UI uses active-plans fields only. */
export function enrichStakingPools(pools, {activeTokens} = {}) {
  const tokenByContract = new Map();

  (activeTokens || []).forEach(token => {
    const addr = normalizeContractAddress(token?.contractAddress);
    if (addr) {
      tokenByContract.set(addr, token);
    }
  });

  return (pools || []).map(pool => {
    const addr = normalizeContractAddress(pool.contractAddress);
    const meta = tokenByContract.get(addr);
    const known = KNOWN_STAKING_TOKENS[addr];
    const tokenType = meta?.tokenType || known?.tokenType || pool.tokenType;
    const normalizedPoolLabel = normalizeNetworkLabel(pool.networkLabel);
    const normalizedTokenLabel = normalizeNetworkLabel(meta?.networkLabel);
    const inferredLabel = networkLabelFromTokenType(
      tokenType,
      meta?.evmType || known?.evmType || pool.evmType,
    );
    return {
      ...pool,
      tokenType,
      evmType: meta?.evmType || known?.evmType || pool.evmType,
      networkLabel:
        normalizeNetworkLabel(known?.networkLabel) ||
        normalizedTokenLabel ||
        normalizedPoolLabel ||
        inferredLabel,
      minStakeAmount:
        pool.minStakeAmount ??
        meta?.minStakeAmount ??
        meta?.minimumStake ??
        1,
      imgUrl: meta?.currencyimage || pool.imgUrl,
      stakeEnabled:
        pool.stakeEnabled !== false &&
        (pool.plans?.length ?? 0) > 0 &&
        !!pool.contractAddress,
    };
  });
}
