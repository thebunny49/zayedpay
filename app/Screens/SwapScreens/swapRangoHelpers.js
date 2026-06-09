import {ethers} from '../../BlockChainActions/QuickCryptoEthers';
import {convert} from '../../Global/Helper/convert';
import {transferCrypto} from '../../BlockChainActions/Wallet';
import {SaveCommissionApi} from '../../api/Actions';

/** Sum DEX swapper fees from Rango route (shown as liquidity provider fee). */
export function parseLiquidityFeeFromRoute(route, fromDecimals) {
  if (!route?.fee?.length) {
    return 0;
  }
  let total = 0n;
  route.fee.forEach(f => {
    if (f?.expenseType !== 'DECREASE_FROM_OUTPUT' || !f?.amount) {
      return;
    }
    const name = String(f?.name || '').toLowerCase();
    if (name.includes('swapper') || name.includes('rango')) {
      try {
        total += BigInt(f.amount);
      } catch (e) {
        // skip invalid fee amount
      }
    }
  });
  if (total === 0n) {
    return 0;
  }
  return parseFloat(ethers.formatUnits(total, fromDecimals)) || 0;
}

export function getRangoPriceImpact(route, quoteResultType) {
  if (
    quoteResultType === 'HIGH_IMPACT' ||
    quoteResultType === 'HIGH_IMPACT_FOR_CREATE_TX'
  ) {
    return 16;
  }
  if (!route?.outputAmount || !route?.outputAmountMin) {
    return 0;
  }
  try {
    const out = BigInt(route.outputAmount);
    const min = BigInt(route.outputAmountMin);
    if (out <= 0n) {
      return 0;
    }
    const pct = Number(((out - min) * 10000n) / out) / 100;
    return pct > 0 ? pct : 0;
  } catch (e) {
    return 0;
  }
}

/** Same display helper as legacy Swap.js */
export function getPriceImpactDisplay(swapDetails) {
  if (
    swapDetails?.minimumReceived &&
    parseFloat(swapDetails.minimumReceived) > 0
  ) {
    if (swapDetails.priceimpact && parseFloat(swapDetails.priceimpact) > 0) {
      return parseFloat(swapDetails.priceimpact);
    }
    return '<0.01';
  }
  return 0;
}

export function buildSwapDetailsFromRoute({
  route,
  quoteResultType,
  fromToken,
  toToken,
  fromAmount,
  adminFeeData,
}) {
  const minimumReceived = route?.outputAmountMin
    ? parseFloat(
        ethers.formatUnits(route.outputAmountMin, toToken.decimals),
      )
    : 0;
  const liquidityFee = parseLiquidityFeeFromRoute(route, fromToken.decimals);
  const priceimpact = getRangoPriceImpact(route, quoteResultType);
  const fromNum = parseFloat(fromAmount) || 0;
  const adminFeeAmount =
    (parseFloat(adminFeeData?.feePer || 0) * fromNum) / 100;

  let priceper = 0;
  if (route?.outputAmount && fromNum > 0) {
    const out = parseFloat(
      ethers.formatUnits(route.outputAmount, toToken.decimals),
    );
    if (out > 0) {
      priceper = out / fromNum;
    }
  }

  return {
    minimumReceived,
    liquidityFee,
    priceimpact,
    adminFeeAmount,
    priceper,
    swapperTitle: route?.swapper?.title || '',
  };
}

/** Admin commission transfer after successful swap (dynamic fee from backend). */
export async function transferSwapAdminFee({
  adminFeeData,
  fromAmount,
  fromToken,
  walletRow,
  walletAddress,
  chainId,
}) {
  const feeAmount =
    (parseFloat(adminFeeData?.feePer || 0) * parseFloat(fromAmount || 0)) / 100;
  if (!feeAmount || !adminFeeData?.adminAddress || !walletRow?.privKey) {
    return {status: false};
  }

  const amount = await convert(feeAmount);
  const isNative =
    fromToken.symbol === 'BNB' || fromToken.symbol === 'ETH';
  const params = {
    toAddress: adminFeeData.adminAddress,
    fromAddress: walletAddress,
    amount: amount?.toString(),
    privKey: walletRow.privKey,
    tokenType: walletRow.tokenType,
    contractAddress: isNative ? '' : fromToken.address,
    decimal: walletRow.decimal ?? fromToken.decimals,
    currencyName: walletRow.currencyName || fromToken.name,
    evmType: walletRow.evmType,
    balance: walletRow.accurateBal,
    walletAddress: walletRow.walletaddress || walletAddress,
    fromDecimal: fromToken.decimals,
  };

  const {hash, status} = await transferCrypto(params, walletRow);
  if (status && hash) {
    try {
      const swapAmount = await convert(fromAmount);
      await SaveCommissionApi({
        currencyaddress: fromToken.address || '',
        address: walletAddress,
        symbol: fromToken.symbol,
        hash,
        amount: swapAmount?.toString(),
        commissionfee: feeAmount?.toString(),
        chainId,
        message: 'Swap commission',
      });
    } catch (e) {
      console.log('SaveCommissionApi swap', e);
    }
  }
  return {status, hash};
}
