import {ethers} from 'ethers';
import getRpcUrl from './getRpcUrl';

export const simpleRpcProvider = new ethers.JsonRpcProvider(getRpcUrl());

export default null;
