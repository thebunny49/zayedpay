import {ethers} from 'ethers';
import getRpcUrl from './getRpcUrl';
import {getActiveBnbSwapNetwork} from '../../../../config/Swap/bnbSwapConfig';

export const simpleRpcProvider = new ethers.JsonRpcProvider(
  getRpcUrl(),
  {chainId: getActiveBnbSwapNetwork().chainId, name: 'bnb'},
  {staticNetwork: true},
);

export default null;
