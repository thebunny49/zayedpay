import StakingHomeScreen from './screens/StakingHomeScreen';
import ApiStakeScreen from './screens/ApiStakeScreen';
import ApiPositionsScreen from './screens/ApiPositionsScreen';
import {withStakingProvider} from './withStakingProvider';

export const TokenStakingHome = withStakingProvider(StakingHomeScreen);
export const ApiStake = withStakingProvider(ApiStakeScreen);
export const ApiStakePositions = withStakingProvider(ApiPositionsScreen);

export {
  StakingConnectionProvider,
  useStakingConnection,
} from './context/StakingConnectionContext';
