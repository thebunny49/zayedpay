import {ALLOWED_PAIRS} from './types';

//for save
export const allowedPairs = item => ({
  type: ALLOWED_PAIRS,
  data: item,
});
