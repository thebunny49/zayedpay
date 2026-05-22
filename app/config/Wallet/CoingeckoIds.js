'use strict';

/** CoinGecko API ids — primary live USD/fiat price source for balance display. */
export const SYMBOL_TO_COINGECKO_ID = {
  ADA: 'cardano',
  APE: 'apecoin',
  ARB: 'arbitrum',
  AVAX: 'avalanche-2',
  BNB: 'binancecoin',
  BTC: 'bitcoin',
  BTT: 'bittorrent',
  BUSD: 'binance-usd',
  BUSDB: 'binance-usd',
  DAI: 'dai',
  DOT: 'polkadot',
  EOS: 'eos',
  ETH: 'ethereum',
  FTM: 'fantom',
  JASMY: 'jasmycoin',
  MATIC: 'matic-network',
  ONE: 'harmony',
  OP: 'optimism',
  SHIB: 'shiba-inu',
  SOL: 'solana',
  TRX: 'tron',
  USDC: 'usd-coin',
  USDT: 'tether',
  WBTC: 'wrapped-bitcoin',
  WBNB: 'wbnb',
  XRP: 'ripple',
};

export const getCoingeckoIdForSymbol = symbol => {
  if (!symbol) {
    return null;
  }
  return SYMBOL_TO_COINGECKO_ID[String(symbol).trim().toUpperCase()] ?? null;
};
