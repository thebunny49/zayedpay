import {getTokenConfig} from '../config/getTokenConfig';
import {createBscStandardStakeService} from './bscStandardStakeService';

export function getStakeService(tokenId, credentials) {
  const config = getTokenConfig(tokenId);
  if (!config) {
    throw new Error(`Staking not available for token: ${tokenId}`);
  }

  if (config.serviceType === 'bscStandard' || config.chain === 'BSC') {
    return createBscStandardStakeService(config, credentials);
  }

  throw new Error(`No stake service for ${tokenId}`);
}
