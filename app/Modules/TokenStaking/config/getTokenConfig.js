import {getStakingTokenById} from './stakingRegistry';

export function getTokenConfig(tokenId) {
  const entry = getStakingTokenById(tokenId);
  if (!entry) {
    return null;
  }
  return entry;
}
