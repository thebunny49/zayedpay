import {ethers} from 'ethers';
import {createStakeProvider, createStakeSigner} from './evmStakeClient';
import {formatStakeAmount} from '../helpers/formatStakeAmount';

function normalizePosition(raw, index) {
  const stakedAmount = raw.stakedAmount ?? raw[0];
  const stakingEndTime = raw.stakingEndTime ?? raw[1];
  const startDate = raw.startDate ?? raw[2];
  const planType = Number(raw.planType ?? raw[3]);
  const withdrawn = Boolean(raw.withdrawn ?? raw[4]);
  const totalReward = raw.totalReward ?? raw[5];

  return {
    index,
    stakedAmount: stakedAmount?.toString?.() ?? String(stakedAmount),
    stakingEndTime: Number(stakingEndTime),
    startDate: Number(startDate),
    planType,
    withdrawn,
    totalReward: totalReward?.toString?.() ?? String(totalReward),
  };
}

function txErrorMessage(err) {
  if (err?.reason) {
    return err.reason;
  }
  if (err?.shortMessage) {
    return err.shortMessage;
  }
  return err?.message || 'Transaction failed';
}

/**
 * BSC staking service — same contract flow as Silvernova_website_v2 Staking.jsx.
 */
export function createBscStandardStakeService(tokenConfig, {privKey, userAddress}) {
  const {rpcUrl, tokenAddress, stakingAddress, tokenAbi, stakingAbi, decimals} =
    tokenConfig;

  const readProvider = createStakeProvider(rpcUrl);
  const signer = createStakeSigner(privKey, rpcUrl);

  const tokenRead = new ethers.Contract(tokenAddress, tokenAbi, readProvider);
  const tokenWrite = new ethers.Contract(tokenAddress, tokenAbi, signer);
  const stakingRead = new ethers.Contract(
    stakingAddress,
    stakingAbi,
    readProvider,
  );
  const stakingWrite = new ethers.Contract(stakingAddress, stakingAbi, signer);

  return {
    async fetchAccountState() {
      try {
        const [balance, allowance] = await Promise.all([
          tokenRead.balanceOf(userAddress),
          tokenRead.allowance(userAddress, stakingAddress),
        ]);

        let positions = [];
        try {
          const stakes = await stakingRead.getUserStakes(userAddress);
          positions = (stakes || []).map((s, i) => normalizePosition(s, i));
        } catch {
          const count = Number(
            await stakingRead.userStakingCount(userAddress),
          );
          const rows = await Promise.all(
            Array.from({length: count}, (_, i) =>
              stakingRead.userStaking(userAddress, i),
            ),
          );
          positions = rows.map((s, i) => normalizePosition(s, i));
        }

        const balanceRaw = ethers.formatUnits(balance, decimals);

        return {
          status: true,
          balanceHuman: formatStakeAmount(balanceRaw),
          balanceRaw,
          allowanceWei: allowance,
          positions,
        };
      } catch (err) {
        console.log('fetchAccountState', err);
        return {
          status: false,
          msg: txErrorMessage(err),
          balanceHuman: '0',
          allowanceWei: 0n,
          positions: [],
        };
      }
    },

    async approveMax(humanCap) {
      try {
        const amount = ethers.parseUnits(
          String(humanCap || tokenConfig.approveCapHuman || '1000000'),
          decimals,
        );
        const tx = await tokenWrite.approve(stakingAddress, amount);
        const receipt = await tx.wait();
        return {
          status: true,
          hash: receipt?.hash || tx.hash,
          msg: 'Approved',
        };
      } catch (err) {
        console.log('approveMax', err);
        return {status: false, msg: txErrorMessage(err)};
      }
    },

    async stake(humanAmount, planType) {
      try {
        const amountWei = ethers.parseUnits(String(humanAmount), decimals);
        const tx = await stakingWrite.stakeTokens(amountWei, planType);
        const receipt = await tx.wait();
        return {
          status: true,
          hash: receipt?.hash || tx.hash,
          msg: 'Staked',
        };
      } catch (err) {
        console.log('stake', err);
        return {status: false, msg: txErrorMessage(err)};
      }
    },

    async withdraw(index) {
      try {
        const tx = await stakingWrite.withdraw(index);
        const receipt = await tx.wait();
        return {
          status: true,
          hash: receipt?.hash || tx.hash,
          msg: 'Withdrawn',
        };
      } catch (err) {
        console.log('withdraw', err);
        return {status: false, msg: txErrorMessage(err)};
      }
    },
  };
}
