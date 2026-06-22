import {getActiveBnbSwapNetwork} from '../../../../config/Swap/bnbSwapConfig';

export default function getRpcUrl() {
  return getActiveBnbSwapNetwork().rpc;
}
