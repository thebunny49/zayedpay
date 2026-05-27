import {ethers} from 'ethers';

export function createStakeProvider(rpcUrl) {
  return new ethers.JsonRpcProvider(rpcUrl);
}

export function createStakeSigner(privKey, rpcUrl) {
  const provider = createStakeProvider(rpcUrl);
  return new ethers.Wallet(privKey, provider);
}
