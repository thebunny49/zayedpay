/** ERC20 — matches Silvernova_website_v2 SRN_ABI. */
export const SRN_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function balanceOf(address owner) view returns (uint256)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function approve(address spender, uint256 amount) returns (bool)',
];

/** Staking contract — methods used by the app (v2 SilvernoveStake). */
export const STAKING_ABI = [
  'function stakeTokens(uint256 tokenAmount, uint8 planType)',
  'function withdraw(uint256 _index)',
  'function userStakingCount(address user) view returns (uint256)',
  'function userStaking(address user, uint256 index) view returns (uint256 stakedAmount, uint256 stakingEndTime, uint256 startDate, uint8 planType, bool withdrawn, uint256 totalReward)',
  'function getUserStakes(address user) view returns (tuple(uint256 stakedAmount, uint256 stakingEndTime, uint256 startDate, uint8 planType, bool withdrawn, uint256 totalReward)[])',
];
