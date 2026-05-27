import {ethers} from 'ethers';

/** Max decimals shown anywhere in the staking module UI. */
export const STAKE_DISPLAY_DECIMALS = 4;

/**
 * Format a token amount for display (never more than maxDecimals fractional digits).
 * Uses string truncation so ethers long decimal strings cannot leak into UI.
 */
export function formatStakeAmount(value, maxDecimals = STAKE_DISPLAY_DECIMALS) {
  if (value == null || value === '') {
    return '0';
  }

  const raw = String(value).trim().replace(/,/g, '');
  if (!raw || raw === 'NaN') {
    return '0';
  }

  const negative = raw.startsWith('-');
  const unsigned = negative ? raw.slice(1) : raw;

  const sci = unsigned.match(/^(\d+(?:\.\d+)?)[eE]([+-]?\d+)$/);
  let normalized = unsigned;
  if (sci) {
    const base = parseFloat(unsigned);
    if (!Number.isFinite(base)) {
      return '0';
    }
    normalized = base.toFixed(maxDecimals);
  }

  const parts = normalized.split('.');
  const whole = (parts[0] || '0').replace(/\D/g, '') || '0';
  let fraction = (parts[1] || '').replace(/\D/g, '').slice(0, maxDecimals);
  fraction = fraction.replace(/0+$/, '');

  const body = fraction ? `${whole}.${fraction}` : whole;
  return negative ? `-${body}` : body;
}

export function formatStakeAmountWithSymbol(value, symbol, maxDecimals = STAKE_DISPLAY_DECIMALS) {
  const amt = formatStakeAmount(value, maxDecimals);
  return symbol ? `${amt} ${symbol}` : amt;
}

/** Format on-chain wei (string/BigInt) for UI — never exposes full formatUnits precision. */
export function formatStakeUnits(amountWei, decimals, maxDecimals = STAKE_DISPLAY_DECIMALS) {
  try {
    return formatStakeAmount(ethers.formatUnits(amountWei, decimals), maxDecimals);
  } catch {
    return '0';
  }
}
