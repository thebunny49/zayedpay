/**
 * TradingView symbol + range mapping for wallet price charts.
 * Pairs use liquid USDT markets (similar to CMC / CoinGecko spot charts).
 */
export const TRADING_VIEW_SYMBOL_MAP = {
  BTC: 'BINANCE:BTCUSDT',
  ETH: 'BINANCE:ETHUSDT',
  BNB: 'BINANCE:BNBUSDT',
  TRX: 'BINANCE:TRXUSDT',
  USDT: 'COINBASE:USDTUSD',
  USDC: 'COINBASE:USDCUSD',
  DAI: 'BINANCE:DAIUSDT',
  WBTC: 'BINANCE:WBTCUSDT',
  WETH: 'BINANCE:ETHUSDT',
  UNI: 'BINANCE:UNIUSDT',
  LINK: 'BINANCE:LINKUSDT',
  MATIC: 'BINANCE:MATICUSDT',
  AVAX: 'BINANCE:AVAXUSDT',
  SOL: 'BINANCE:SOLUSDT',
  DOT: 'BINANCE:DOTUSDT',
  ADA: 'BINANCE:ADAUSDT',
  XRP: 'BINANCE:XRPUSDT',
  DOGE: 'BINANCE:DOGEUSDT',
  SHIB: 'BINANCE:SHIBUSDT',
  LTC: 'BINANCE:LTCUSDT',
  ATOM: 'BINANCE:ATOMUSDT',
  APT: 'BINANCE:APTUSDT',
  ARB: 'BINANCE:ARBUSDT',
  OP: 'BINANCE:OPUSDT',
};

/** Stablecoins — flat price; chart widget is not useful. */
export const STABLECOIN_SYMBOLS = new Set(['USDT', 'USDC', 'BUSD', 'DAI', 'TUSD', 'USDP']);

/** USD spot pairs — closer to CoinGecko / CMC index prices. */
const TRADING_VIEW_USD_SYMBOL_MAP = {
  BTC: 'COINBASE:BTCUSD',
  ETH: 'COINBASE:ETHUSD',
  BNB: 'BINANCE:BNBUSD',
  SOL: 'COINBASE:SOLUSD',
  XRP: 'COINBASE:XRPUSD',
  ADA: 'COINBASE:ADAUSD',
  DOGE: 'COINBASE:DOGEUSD',
  LTC: 'COINBASE:LTCUSD',
  LINK: 'COINBASE:LINKUSD',
  AVAX: 'COINBASE:AVAXUSD',
  DOT: 'COINBASE:DOTUSD',
  UNI: 'COINBASE:UNIUSD',
  MATIC: 'COINBASE:MATICUSD',
};

export const getTradingViewSymbol = (currencySymbol = '', fiatSymbol = 'usd') => {
  const upper = String(currencySymbol).toUpperCase().trim();
  const fiat = String(fiatSymbol).toLowerCase().trim();
  if (!upper || STABLECOIN_SYMBOLS.has(upper)) {
    return null;
  }
  if (fiat === 'usd' && TRADING_VIEW_USD_SYMBOL_MAP[upper]) {
    return TRADING_VIEW_USD_SYMBOL_MAP[upper];
  }
  if (TRADING_VIEW_SYMBOL_MAP[upper]) {
    return TRADING_VIEW_SYMBOL_MAP[upper];
  }
  return `BINANCE:${upper}USDT`;
};

/** Maps wallet range chips to TradingView interval + visible range. */
export const getTradingViewRangeConfig = range => {
  switch (range) {
    case '1W':
      return {interval: '60', tvRange: '5D'};
    case '1M':
      return {interval: '240', tvRange: '1M'};
    case '3M':
      return {interval: 'D', tvRange: '3M'};
    case '1Y':
      return {interval: 'D', tvRange: '12M'};
    case '3Y':
      return {interval: 'W', tvRange: '60M'};
    case '1D':
    default:
      return {interval: '15', tvRange: '1D'};
  }
};
