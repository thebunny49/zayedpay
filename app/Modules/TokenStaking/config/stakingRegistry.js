import {SILVERNOVA_CONFIG} from './tokens/silvernova';

/** Enabled staking tokens — add more entries as new tokens are onboarded. */
export const STAKING_TOKENS = [
  {
    ...SILVERNOVA_CONFIG,
    enabled: true,
    serviceType: 'bscStandard',
  },
];

export function getStakingTokenById(tokenId) {
  return STAKING_TOKENS.find(t => t.id === tokenId && t.enabled);
}

export function getEnabledStakingTokens() {
  return STAKING_TOKENS.filter(t => t.enabled);
}

/** Stable reference for hooks — do not call filter() inline in components. */
export const ENABLED_STAKING_TOKENS = STAKING_TOKENS.filter(t => t.enabled);
