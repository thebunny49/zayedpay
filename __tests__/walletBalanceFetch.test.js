jest.mock('../app/BlockChainActions/getBalance', () => ({
  getBalance: jest.fn(),
  getBalanceMultiCall: jest.fn(),
}));
jest.mock('../app/BlockChainActions/NetworkStore', () => ({
  getCustomNetworks: jest.fn(async () => []),
}));
jest.mock('../app/api/Actions', () => ({
  updateCurrencyData: jest.fn(async () => ({currencyListRes: []})),
}));
jest.mock('axios');

import {
  getWalletTokensFingerprint,
  isWalletListCacheValid,
  mergeCoingeckoFiatPrices,
  parseTokenFiatPrice,
  parseTokenChangePercent,
  formatToken24hChange,
  buildWalletPriceRequestArr,
} from '../app/Global/Helper/walletBalanceFetch';

describe('walletBalanceFetch helpers', () => {
  test('parseTokenFiatPrice rejects invalid values', () => {
    expect(parseTokenFiatPrice('12.5')).toBe(12.5);
    expect(parseTokenFiatPrice(-1)).toBe(0);
    expect(parseTokenFiatPrice('x')).toBe(0);
  });

  test('buildWalletPriceRequestArr never sends cached fiat to backend', () => {
    const rows = buildWalletPriceRequestArr([
      {currencySymbol: 'ETH', fiatVal: 999, capId: '1', contractAddress: ''},
    ]);
    expect(rows[0].fiatVal).toBe(0);
  });

  test('getWalletTokensFingerprint tracks enabled tokens only', () => {
    const wallets = [
      [
        {_id: 'b', enabledStatus: true},
        {_id: 'a', enabledStatus: true},
        {_id: 'c', enabledStatus: false},
      ],
    ];
    expect(getWalletTokensFingerprint(wallets, 0)).toBe('a,b');
  });

  test('isWalletListCacheValid matches fingerprint', () => {
    const cached = [{_id: '2'}, {_id: '1'}];
    expect(isWalletListCacheValid(cached, '1,2')).toBe(true);
    expect(isWalletListCacheValid(cached, '1,3')).toBe(false);
    expect(isWalletListCacheValid([], '1')).toBe(false);
  });

  test('formatToken24hChange formats signed percent with 2 decimals', () => {
    expect(formatToken24hChange(-2.59962435)).toBe('-2.60%');
    expect(formatToken24hChange(0.719382145)).toBe('+0.72%');
    expect(formatToken24hChange(0)).toBe('0.00%');
    expect(parseTokenChangePercent('x')).toBeNull();
  });

  test('mergeCoingeckoFiatPrices prefers live CoinGecko price', () => {
    const priced = [{_id: '1', fiatVal: 100, currencySymbol: 'ETH'}];
    const cg = [{_id: '1', fiatVal: 2500, change: 1.2}];
    const merged = mergeCoingeckoFiatPrices(priced, cg);
    expect(merged[0].fiatVal).toBe(2500);
    expect(merged[0].change).toBe(1.2);
  });
});
