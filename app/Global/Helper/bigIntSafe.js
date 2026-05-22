'use strict';

import {ethers} from '../../BlockChainActions/QuickCryptoEthers';

/**
 * Web3 / multicall often return JSBI — never use Number(jsbi), parseInt(jsbi), or `x / 1e18`.
 */

export function weiToIntegerString(value) {
  if (value == null || value === '') {
    return '0';
  }
  if (typeof value === 'string') {
    return value.replace(/^0x/i, '') || '0';
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(Math.trunc(value));
  }
  if (typeof value === 'bigint') {
    return value.toString();
  }
  if (typeof value === 'object') {
    if (value.hex != null) {
      return weiToIntegerString(value.hex);
    }
    if (value._hex != null) {
      return weiToIntegerString(value._hex);
    }
    if (typeof value.toString === 'function') {
      const s = value.toString();
      if (s && s !== '[object Object]') {
        return s.replace(/^0x/i, '');
      }
    }
  }
  return '0';
}

export function coerceDecimalCount(decimals) {
  if (decimals == null || decimals === '') {
    return 18;
  }
  if (typeof decimals === 'number' && Number.isFinite(decimals)) {
    return decimals;
  }
  if (typeof decimals === 'string') {
    const n = parseInt(decimals, 10);
    return Number.isFinite(n) ? n : 18;
  }
  if (typeof decimals === 'bigint') {
    return Number(decimals);
  }
  return 18;
}

/** Raw chain integer (wei / token base units) → human-readable number. */
export function fromWei(value, decimals = 18) {
  try {
    return parseFloat(
      ethers.formatUnits(weiToIntegerString(value), coerceDecimalCount(decimals)),
    );
  } catch (err) {
    return 0;
  }
}

/** Multicall / web3 `{ hex: JSBI }` → integer for comparisons (same role as old `parseInt(x.hex)`). */
export function hexWeiToNumber(value) {
  const s = weiToIntegerString(value);
  if (!s || s === '0') {
    return 0;
  }
  if (/^0x/i.test(String(value)) || /^[0-9a-fA-F]+$/.test(s) && s.length > 12) {
    return parseInt(s.replace(/^0x/i, ''), 16) || 0;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : parseInt(s, 10) || 0;
}

export function toSafeNumber(value) {
  if (value == null || value === '') {
    return 0;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const n = parseFloat(value);
    return Number.isFinite(n) ? n : 0;
  }
  try {
    const n = parseFloat(ethers.formatUnits(weiToIntegerString(value), 18));
    return Number.isFinite(n) ? n : 0;
  } catch (err) {
    return 0;
  }
}

/** web3 `getGasPrice()` × gasLimit — never use `gasPrice * gasLimit` on JSBI. */
export function multiplyWeiValues(a, b) {
  try {
    const product =
      BigInt(weiToIntegerString(a)) * BigInt(weiToIntegerString(b));
    return product.toString();
  } catch (err) {
    return '0';
  }
}
