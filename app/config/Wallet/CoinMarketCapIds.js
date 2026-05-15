'use strict';

/**
 * CoinMarketCap coin ids for catalog symbols (API does not return capId).
 * Icons: https://s2.coinmarketcap.com/static/img/coins/64x64/{id}.png
 */
export const SYMBOL_TO_CMC_ID = {
  ADA: 2010,
  APE: 18876,
  ARB: 11841,
  AURORA: 14803,
  AVAX: 5805,
  BNB: 1839,
  BTC: 1,
  BTCB: 4023,
  BTT: 3718,
  BUSD: 4687,
  BUSDB: 4687,
  'BSC-USD': 3408,
  DAI: 4943,
  DOT: 6636,
  EOS: 1765,
  ETH: 1027,
  FTM: 3513,
  JASMY: 8526,
  MATIC: 3890,
  ONE: 3945,
  OP: 11840,
  SHIB: 5994,
  SOL: 5426,
  TFUEL: 3822,
  THETA: 2416,
  TONCOIN: 11419,
  TRX: 1958,
  TUSD: 2563,
  UNI: 7083,
  USDC: 3408,
  USDT: 825,
  VET: 3077,
  WBTC: 3717,
  WBNB: 7192,
  XLM: 512,
  XRP: 52,
  FLR: 7950,
  XDAI: 8635,
  XAUT: 5176,
  XAUt: 5176,
};

export const getCapIdForSymbol = symbol => {
  if (!symbol) {
    return null;
  }
  const key = String(symbol).trim().toUpperCase();
  return SYMBOL_TO_CMC_ID[key] ?? null;
};
