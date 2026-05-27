import StakingHomeScreen from './screens/StakingHomeScreen';
import TokenStakeScreen from './screens/TokenStakeScreen';
import TokenPositionsScreen from './screens/TokenPositionsScreen';
import {withStakingProvider} from './withStakingProvider';

export const TokenStakingHome = withStakingProvider(StakingHomeScreen);
export const TokenStake = withStakingProvider(TokenStakeScreen);
export const TokenStakePositions = withStakingProvider(TokenPositionsScreen);

export {
  StakingConnectionProvider,
  useStakingConnection,
} from './context/StakingConnectionContext';
export {
  ENABLED_STAKING_TOKENS,
  getEnabledStakingTokens,
  getStakingTokenById,
} from './config/stakingRegistry';
