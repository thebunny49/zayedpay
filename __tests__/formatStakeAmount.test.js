import {
  formatStakeAmount,
  formatStakeUnits,
} from '../app/Modules/TokenStaking/helpers/formatStakeAmount';

describe('formatStakeAmount', () => {
  it('truncates ethers long decimals to 4 places', () => {
    expect(formatStakeAmount('14.479592592921107352')).toBe('14.4795');
  });

  it('trims trailing zeros', () => {
    expect(formatStakeAmount('4.0000')).toBe('4');
  });

  it('formats wei via formatStakeUnits', () => {
    const wei = '14479592592921107352'; // 14.479592592921107352 SRN @ 18 decimals
    expect(formatStakeUnits(wei, 18)).toBe('14.4795');
  });
});
