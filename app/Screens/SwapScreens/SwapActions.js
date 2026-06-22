import 'react-native-get-random-values';
import '@ethersproject/shims';
import {Multicall, ContractCallResults} from 'ethereum-multicall';
import {ethers} from 'ethers';
import BEP20 from '../../ABI/BEP20.json';
import FactoryABI from '../../ABI/FactoryABI.json';
import LPTokenABI from '../../ABI/LPABI.json';
import {convert} from '../../Global/Helper/convert';
import {hexWeiToNumber} from '../../Global/Helper/bigIntSafe';
import JSBI from 'jsbi';
import {WalletConstants} from '../../config/Wallet/WalletConstants';
import {getActiveBnbSwapNetwork} from '../../config/Swap/bnbSwapConfig';

var liqutityfee = parseFloat(WalletConstants.liqutityfee);
var zeroAddr = '0x0000000000000000000000000000000000000000';

function getBnbProvider() {
  return new ethers.JsonRpcProvider(
    getActiveBnbSwapNetwork().rpc,
    {chainId: getActiveBnbSwapNetwork().chainId, name: 'bnb'},
    {staticNetwork: true},
  );
}

////////////////gettokendetails
export async function getTokenDetail(address) {
  try {
    var BEP20ABI = BEP20;
    const multicall = new Multicall({
      ethersProvider: getBnbProvider(),
    });

    const contractCallContext = [
      {
        reference: 'symbol',
        contractAddress: address,
        abi: BEP20ABI,
        calls: [
          {
            reference: 'symbol',
            methodName: 'symbol',
            methodParameters: [],
          },
        ],
      },
      {
        reference: 'name',
        contractAddress: address,
        abi: BEP20ABI,
        calls: [
          {
            reference: 'name',
            methodName: 'name',
            methodParameters: [],
          },
        ],
      },
      {
        reference: 'decimals',
        contractAddress: address,
        abi: BEP20ABI,
        calls: [
          {
            reference: 'decimals',
            methodName: 'decimals',
            methodParameters: [],
          },
        ],
      },
    ];

    const results: ContractCallResults = await multicall.call(
      contractCallContext,
    );
    var tokenName = await getFormatMulticall(results, 'name', 0);
    var symbol = await getFormatMulticall(results, 'symbol', 0);
    var decimals = await getFormatMulticall(results, 'decimals', 0);
    return {
      tokenName: tokenName,
      symbol: symbol,
      decimals: decimals,
      status: true,
    };
  } catch (err) {
    return {
      tokenName: '',
      symbol: '',
      decimals: '',
      status: false,
    };
  }
}

export async function getAllReserves(
  biswapLP,
  pancakeLP,
  bitdriveLP,
  fromAddr,
  toAddr,
) {
  var addLPBalances = [];

  if (biswapLP != zeroAddr) {
    addLPBalances.push({
      reference: 'getReservesbiswap',
      contractAddress: biswapLP,
      abi: LPTokenABI,
      calls: [
        {
          reference: 'getReserves',
          methodName: 'getReserves',
          methodParameters: [],
        },
      ],
    });
  }

  if (pancakeLP != zeroAddr) {
    addLPBalances.push({
      reference: 'getReservespancake',
      contractAddress: pancakeLP,
      abi: LPTokenABI,
      calls: [
        {
          reference: 'getReserves',
          methodName: 'getReserves',
          methodParameters: [],
        },
      ],
    });
  }

  if (bitdriveLP != zeroAddr) {
    addLPBalances.push({
      reference: 'getReservesbitdrive',
      contractAddress: bitdriveLP,
      abi: LPTokenABI,
      calls: [
        {
          reference: 'getReserves',
          methodName: 'getReserves',
          methodParameters: [],
        },
      ],
    });
  }

  const multicall = new Multicall({
    ethersProvider: getBnbProvider(),
  });

  const results1: ContractCallResults = await multicall.call(addLPBalances);

  var biswapreserve0 = 0;
  var biswapreserve1 = 0;
  if (biswapLP != zeroAddr) {
    var BiswapgetReserves = await getFormatMulticall1(
      results1,
      'getReservesbiswap',
      0,
    );

    var biswapreserve0 = hexWeiToNumber(BiswapgetReserves[0].hex);
    var biswapreserve1 = hexWeiToNumber(BiswapgetReserves[1].hex);
  }
  var pancakereserve0 = 0;
  var pancakereserve1 = 0;
  if (pancakeLP != zeroAddr) {
    var pancakeReserves = await getFormatMulticall1(
      results1,
      'getReservespancake',
      0,
    );
    var pancakereserve0 = hexWeiToNumber(pancakeReserves[0].hex);
    var pancakereserve1 = hexWeiToNumber(pancakeReserves[1].hex);
  }

  var bitdrivereserve0 = 0;
  var bitdrivereserve1 = 0;
  if (bitdriveLP != zeroAddr) {
    var bitdriveReserves = await getFormatMulticall1(
      results1,
      'getReservesbitdrive',
      0,
    );
    var bitdrivereserve0 = hexWeiToNumber(bitdriveReserves[0].hex);
    var bitdrivereserve1 = hexWeiToNumber(bitdriveReserves[1].hex);
  }
  if (fromAddr < toAddr) {
    var token0 = fromAddr;
  } else {
    var token0 = toAddr;
  }
  if (fromAddr == token0) {
    var biswapreserveA = biswapreserve0;
    var biswapreserveB = biswapreserve1;

    var pancakereserveA = pancakereserve0;
    var pancakereserveB = pancakereserve1;

    var bitdrivereserveA = bitdrivereserve0;
    var bitdrivereserveB = bitdrivereserve1;
  } else {
    var biswapreserveA = biswapreserve1;
    var biswapreserveB = biswapreserve0;

    var pancakereserveA = pancakereserve1;
    var pancakereserveB = pancakereserve0;

    var bitdrivereserveA = bitdrivereserve1;
    var bitdrivereserveB = bitdrivereserve0;
  }

  return {
    biswap: {
      reserve0: await convert(biswapreserveA),
      reserve1: await convert(biswapreserveB),
    },
    pancake: {
      reserve0: await convert(pancakereserveA),
      reserve1: await convert(pancakereserveB),
    },
    bitdrive: {
      reserve0: await convert(bitdrivereserveA),
      reserve1: await convert(bitdrivereserveB),
    },
  };
}

export async function getFormatMulticall(results, name, pos) {
  try {
    var returnVal =
      results &&
      results.results &&
      results.results[name] &&
      results.results[name].callsReturnContext &&
      results.results[name].callsReturnContext &&
      results.results[name].callsReturnContext[pos] &&
      results.results[name].callsReturnContext[pos].returnValues &&
      results.results[name].callsReturnContext[pos].returnValues[0]
        ? results.results[name].callsReturnContext[pos].returnValues[0]
        : '';

    return returnVal;
  } catch (err) {
    return '';
  }
}
export async function getFormatMulticall1(results, name, pos) {
  try {
    var returnVal =
      results &&
      results.results &&
      results.results[name] &&
      results.results[name].callsReturnContext &&
      results.results[name].callsReturnContext &&
      results.results[name].callsReturnContext[pos] &&
      results.results[name].callsReturnContext[pos].returnValues &&
      results.results[name].callsReturnContext[pos].returnValues
        ? results.results[name].callsReturnContext[pos].returnValues
        : '';
    return returnVal;
  } catch (err) {
    return '';
  }
}

export async function getLPDetails(fromData, toData) {
  var fromAddr = fromData.address;
  var toAddr = toData.address;
  //console.log(fromAddr, "fromAddr2222222222222", toAddr);
  try {
    var LPDetail = await getAllPairs1(fromAddr, toAddr);
    //console.log("lp detailsssssss1112345", LPDetail, fromAddr, toAddr);
    var getPairDfx = LPDetail.getPairDfx;
    var ReserveDetail = await getAllReserves1(getPairDfx, fromAddr, toAddr);

    var reserve0 =
      ReserveDetail && ReserveDetail.reserves && ReserveDetail.reserves.reserve0
        ? ReserveDetail.reserves.reserve0
        : 0;
    var reserve1 =
      ReserveDetail && ReserveDetail.reserves && ReserveDetail.reserves.reserve1
        ? ReserveDetail.reserves.reserve1
        : 0;

    return {
      reserve0: reserve0,
      reserve1: reserve1,
      LPAddress: getPairDfx,
    };
  } catch (err) {
    console.log('getLPDetailsyyyyyyyyyy err', err);
    return {
      reserve0: 0,
      reserve1: 0,
      LPAddress: zeroAddr,
    };
  }
}

async function getAllPairs1(from, to) {
  try {
    const multicall = new Multicall({
      ethersProvider: getBnbProvider(),
    });
    const contractCallContext = [
      {
        reference: 'getPairSite',
        contractAddress: getActiveBnbSwapNetwork().factory,
        abi: FactoryABI,
        calls: [
          {
            reference: 'getPair',
            methodName: 'getPair',
            methodParameters: [from, to],
          },
        ],
      },
    ];

    const results: ContractCallResults = await multicall.call(
      contractCallContext,
    );

    var getPairDfx = await getFormatMulticall(results, 'getPairSite', 0);
    return {
      getPairDfx: getPairDfx,
    };
  } catch (err) {
    return {
      getPairDfx: zeroAddr,
    };
  }
}

async function getAllReserves1(dfxLP, fromAddr, toAddr) {
  try {
    var addLPBalances = [];
    if (dfxLP != zeroAddr) {
      addLPBalances.push({
        reference: 'getReservesdfx',
        contractAddress: dfxLP,
        abi: LPTokenABI,
        calls: [
          {
            reference: 'getReserves',
            methodName: 'getReserves',
            methodParameters: [],
          },
        ],
      });
    }

    if (addLPBalances && addLPBalances.length > 0) {
      const multicall = new Multicall({
        ethersProvider: getBnbProvider(),
      });

      const results1: ContractCallResults = await multicall.call(addLPBalances);

      var reserve0 = 0;
      var reserve1 = 0;
      if (dfxLP != zeroAddr) {
        var dfxgetReserves = await getFormatMulticall1(
          results1,
          'getReservesdfx',
          0,
        );
        reserve0 = String(JSBI.BigInt(dfxgetReserves[0].hex));
        reserve1 = String(JSBI.BigInt(dfxgetReserves[1].hex));
      }

      if (fromAddr < toAddr) {
        var token0 = fromAddr;
      } else {
        var token0 = toAddr;
      }
      if (fromAddr == token0) {
        var reserveA = reserve0;
        var reserveB = reserve1;
      } else {
        var reserveA = reserve1;
        var reserveB = reserve0;
      }

      return {
        reserves: {
          reserve0: reserveA,
          reserve1: reserveB,
        },
      };
    } else {
      return {
        reserves: {
          reserve0: 0,
          reserve1: 0,
        },
      };
    }
  } catch (err) {
    console.log(dfxLP, err, '=================================');
    return {
      reserves: {
        reserve0: 0,
        reserve1: 0,
      },
    };
  }
}

export async function AmountInOutReserve(
  id,
  amountIn,
  reserveValues,
  fromData,
  toData,
  slippageValue,
) {
  //console.log("reserveValuesreserveValues", reserveValues);
  var LPAddress = reserveValues.LPAddress ? reserveValues.LPAddress : zeroAddr;
  var reserveA = reserveValues.reserve0;
  var reserveB = reserveValues.reserve1;

  var swapvalue = amountIn;

  var decimal =
    id == 'from' ? parseFloat(fromData.decimals) : parseFloat(toData.decimals);
  if (decimal > 0) {
    decimal = decimal;
  } else {
    decimal = 18;
  }

  var amountIn = parseFloat(amountIn) * 10 ** parseInt(decimal);

  var swapAmt = amountIn;

  if (id == 'from') {
    var cal = (swapAmt * liqutityfee) / 100;
    var passAmt = swapAmt - cal;
    swapAmt = parseFloat(passAmt);
  }

  var AmtOut = await getAmountOutValue(swapAmt, reserveA, reserveB);
  var AmtIn = await getAmountInValue(swapAmt, reserveA, reserveB);
  //console.log("aksdhfsadfsadf", AmtOut, AmtIn);
  var fromDecimal = parseFloat(fromData.decimals);
  var toDecimal = parseFloat(toData.decimals);

  var decimal =
    id == 'from' ? parseFloat(fromData.decimals) : parseFloat(toData.decimals);
  if (decimal > 0) {
    decimal = decimal;
  } else {
    decimal = 18;
  }

  var fromAmt = 0;
  var toAmt = 0;
  var PriceImpact = 0;
  var fromPer = 0;
  var OriginalAmt = 0;

  var fromPer = 0;
  var cal = 0;

  if (LPAddress != zeroAddr) {
    if (id == 'from') {
      fromAmt = parseFloat(swapvalue) * 10 ** decimal;
      toAmt = AmtOut;
      fromPer = reserveB / reserveA;
    } else {
      fromAmt = AmtIn;
      var cal = (fromAmt * liqutityfee) / 100;
      var passAmt = fromAmt + cal;
      fromAmt = parseFloat(passAmt);

      toAmt = parseFloat(swapvalue) * 10 ** decimal;
      fromPer = reserveA / reserveB;
    }

    var Impactdetails = {
      EstimatedPrice: id == 'from' ? toAmt : fromAmt,
      PoolEstimatedPrice: id == 'from' ? reserveB : reserveA,
    };
    PriceImpact = await calculatePriceImpact(Impactdetails);
    // PriceImpact = await isNumberCheck(PriceImpact);
  }

  var router = zeroAddr;
  var lpAddress = zeroAddr;
  var isSwap = false;
  var isPair = '';

  var fromOriginal = 0;
  var priceImapact = PriceImpact > 0 ? PriceImpact : 0;
  if (LPAddress != zeroAddr && PriceImpact > 0) {
    router = getActiveBnbSwapNetwork().router;
    isSwap = true;
    isPair = 'dfx';
    fromAmt = fromAmt;
    toAmt = toAmt;
    fromPer = fromPer;
    fromOriginal = OriginalAmt;
    lpAddress = LPAddress;
  }

  //console.log(fromPer, "isPairisPairisPair", isPair);

  var fee = liqutityfee;

  var liqFee = (parseFloat(fromAmt) * parseFloat(fee)) / 100;
  if (liqFee && liqFee > 0) {
    liqFee = liqFee;
  }

  var minReceived = {
    fromAmt: parseFloat(fromAmt) / 10 ** fromDecimal,
    toAmt: parseFloat(toAmt) / 10 ** toDecimal,
    id: id,
    slippageValue: slippageValue,
  };

  var minVal = await getMinumumReceived(minReceived);

  return {
    fromAmt: parseFloat(fromAmt) / 10 ** fromDecimal,
    fromOriginal: parseFloat(fromAmt),
    toAmt: parseFloat(toAmt) / 10 ** toDecimal,
    toOriginal: parseFloat(toAmt),
    priceImpact: priceImapact,
    router: router,
    isSwap: isSwap,
    isPair: isPair,
    liqFee: liqFee / 10 ** fromDecimal,
    minMax: minVal,
    fromPer: fromPer,
    lpAddress: lpAddress,
  };
}

function getAmountOutValue(amountIn, reserveIn, reserveOut) {
  /**
     *    uint amountInWithFee = amountIn.mul(9975);
        uint numerator = amountInWithFee.mul(reserveOut);
        uint denominator = reserveIn.mul(10000).add(amountInWithFee);
        amountOut = numerator / denominator;
     */

  var finalAmt1 = 0;
  if (amountIn && parseFloat(amountIn) > 0) {
    var amountIn = JSBI.BigInt(amountIn);
    var nineAmt = JSBI.BigInt(9975);
    var thAmt = JSBI.BigInt(10000);
    var reserveOut = JSBI.BigInt(reserveOut);
    var reserveIn = JSBI.BigInt(reserveIn);
    var amountInWithFee = JSBI.multiply(amountIn, nineAmt);
    var numerator = JSBI.multiply(amountInWithFee, reserveOut);
    var denominator = JSBI.multiply(reserveIn, thAmt);
    var denominator1 = JSBI.add(denominator, amountInWithFee);
    var amountOut = JSBI.divide(numerator, denominator1);
    finalAmt1 = String(amountOut);
  }

  return parseFloat(finalAmt1);
}

function getAmountInValue(amountOut, reserveIn, reserveOut) {
  /**
     *  uint numerator = reserveIn.mul(amountOut).mul(10000);
        uint denominator = reserveOut.sub(amountOut).mul(9975);
        amountIn = (numerator / denominator).add(1);
     */
  var finalAmt1 = 0;
  if (amountOut && parseFloat(amountOut) > 0) {
    var amountOut = JSBI.BigInt(amountOut);
    var reserveOut = JSBI.BigInt(reserveOut);
    var reserveIn = JSBI.BigInt(reserveIn);
    var th = JSBI.BigInt(10000);
    var nine = JSBI.BigInt(9975);
    var multiply = JSBI.multiply(reserveIn, amountOut);
    var numerator = JSBI.multiply(multiply, th);

    var sub = JSBI.subtract(reserveOut, amountOut);
    var denominator = JSBI.multiply(sub, nine);
    var divideVal = JSBI.divide(numerator, denominator);
    var amountIn = JSBI.add(divideVal, JSBI.BigInt(1));
    finalAmt1 = String(amountIn);
    //console.log(finalAmt1, "finalAmt1finalAmt1finalAmt1");
  }

  return parseFloat(finalAmt1);
}

export async function calculatePriceImpact(details) {
  var EstimatedPrice = parseFloat(details.EstimatedPrice);
  var PoolEstimatedPrice = parseFloat(details.PoolEstimatedPrice);
  var price_impactPer = (EstimatedPrice / PoolEstimatedPrice) * 100;
  return price_impactPer;
}
export async function getMinumumReceived(details) {
  var fromAmt = parseFloat(details.fromAmt);
  var toAmt = parseFloat(details.toAmt);
  var id = details.id;
  var slippageValue = details.slippageValue;
  if (id == 'from') {
    var A = (toAmt * slippageValue) / 100;
    var minimumrecevied = toAmt - A;
  } else {
    var A = (fromAmt * slippageValue) / 100;
    var minimumrecevied = A + fromAmt;
  }
  return minimumrecevied;
}
