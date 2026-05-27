import {BSC_STAKING_MAINNET} from '../networkProfile';
import {SRN_ABI, STAKING_ABI} from '../../contracts/stakingAbis';

/** Silvernova (SRN) on BSC — first staking token; mirrors Silvernova_website_v2. */
export const SILVERNOVA_CONFIG = {
  id: 'silvernova',
  symbol: 'SRN',
  name: 'Silvernova',
  chain: 'BSC',
  decimals: 18,
  tokenAddress: '0xb2fFd1b3B48d6913d8D76062CAe30708D2a16e62',
  stakingAddress: '0xc7D247898de0AEe9d43363eF72E85E0C1C66e170',
  tokenAbi: SRN_ABI,
  stakingAbi: STAKING_ABI,
  minStakeAmount: 1,
  approveCapHuman: '1000000',
  rpcUrl: BSC_STAKING_MAINNET.rpcUrl,
  chainId: BSC_STAKING_MAINNET.chainId,
  explorerTxUrl: BSC_STAKING_MAINNET.explorerTxUrl,
  plans: [
    {planType: 1, months: 61, apyLabel: '7.5%'},
    {planType: 2, months: 84, apyLabel: '10.5%'},
    {planType: 3, months: 120, apyLabel: '15.5%'},
  ],
  defaultPlanType: 1,
  accent: '#0459BA',
  accentSoft: '#E8F1FF',
  networkLabel: 'BSC',
  maxApyPercent: 15.5,
};
