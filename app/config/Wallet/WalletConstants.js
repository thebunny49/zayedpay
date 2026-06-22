'use strict';
import {
  etherscankey,
  bscscankey,
  noderealKey,
  transakKey,
  cyptosecretkey,
  rangoApiKey,
} from '@env';

/** true = production backend URL; chain RPCs are always mainnet (testnets via custom networks). */
let mode = true;

let apiURl;
let btcApiUrl;

// Mainnet chain endpoints — used for all built-in default tokens.
const MAINNET = {
  ETH_RPC: 'https://ethereum.publicnode.com',
  // Prefer NodeReal (if key present), fallback public endpoint otherwise.
  BNB_RPC: noderealKey
    ? `https://bsc-mainnet.nodereal.io/v1/${noderealKey}`
    : 'https://bsc-dataseed.binance.org/',
  TRX_RPC: 'https://api.trongrid.io',
  UPRO_RPC: 'https://mainnet-rpc.ultraproscan.io',
  MATIC_RPC: 'https://polygon-bor-rpc.publicnode.com',
  AVAX_RPC: 'https://api.avax.network/ext/bc/C/rpc',
  ETH_EXPLORER: 'https://etherscan.io/tx/',
  BSC_EXPLORER: 'https://bscscan.com/tx/',
  TRX_EXPLORER: 'https://tronscan.org/#/transaction/',
  MATIC_EXPLORER: 'https://polygonscan.com/tx/',
  AVAX_EXPLORER: 'https://snowtrace.io/tx/',
  BTC_EXPLORER: 'https://www.blockchain.com/explorer/transactions/btc/',
  ETHERSCAN_API:
    'https://api.etherscan.io/api?module=account&action=txlist&address=',
  ETHERSCAN_API_TOKEN:
    'https://api.etherscan.io/api?module=account&action=tokentx&contractaddress=',
  BSCSCAN_API:
    'https://api.bscscan.com/api?module=account&action=txlist&address=',
  BSCSCAN_API_TOKEN:
    'https://api.bscscan.com/api?module=account&action=tokentx&contractaddress=',
  TRXSCAN_API: 'https://api.trongrid.io/v1/accounts/',
  MATIC_API:
    'https://api.polygonscan.com/api?module=account&action=txlist&address=',
  MATIC_API_TOKEN:
    'https://api.polygonscan.com/api?module=account&action=tokentx&contractaddress=',
  AVAX_API:
    'https://api.routescan.io/v2/network/mainnet/evm/43114/etherscan/api?module=account&action=txlist&address=',
  AVAX_API_TOKEN:
    'https://api.routescan.io/v2/network/mainnet/evm/43114/etherscan/api?module=account&action=tokentx&contractaddress=',
  ARB_RPC: 'https://arb1.arbitrum.io/rpc',
  OP_RPC: 'https://mainnet.optimism.io',
  BASE_RPC: 'https://mainnet.base.org',
  ARB_EXPLORER: 'https://arbiscan.io/tx/',
  OP_EXPLORER: 'https://optimistic.etherscan.io/tx/',
  BASE_EXPLORER: 'https://basescan.org/tx/',
  ETHERSCAN_V2_API: 'https://api.etherscan.io/v2/api',
  BSCTRACE_RPC: 'https://bsc-mainnet.nodereal.io/v1',
};

if (mode) {
  apiURl = 'https://crywalletbackend.fastsolution.cloud';
  btcApiUrl = 'https://btcapi.fxstwallet.com';
} else {
  apiURl = 'https://fxwalletapi.wearedev.team';
  btcApiUrl = 'http://44.219.6.171:3000';
}

const priceChartUrl = 'https://api.coingecko.com/api/v3';
const walletConnectId = '91d5456e89678ef73f3b9d27337a8dbc';

export const WalletConstants = {
  version: '1.0.0',
  apiURl,
  btcApiUrl,
  ETH_RPC: MAINNET.ETH_RPC,
  BNB_RPC: MAINNET.BNB_RPC,
  BNB_RPC_FALLBACKS: [
    MAINNET.BNB_RPC,
    'https://bsc-dataseed1.binance.org/',
    'https://bsc-dataseed2.binance.org/',
    'https://bsc-dataseed3.binance.org/',
    'https://bsc-dataseed4.binance.org/',
    'https://bsc-rpc.publicnode.com',
  ],
  UPRO_RPC: MAINNET.UPRO_RPC,
  TRX_RPC: MAINNET.TRX_RPC,
  MATIC_RPC: MAINNET.MATIC_RPC,
  AVAX_RPC: MAINNET.AVAX_RPC,
  ETHERSCAN_API: MAINNET.ETHERSCAN_API,
  ETHERSCAN_API_TOKEN: MAINNET.ETHERSCAN_API_TOKEN,
  BSCSCAN_API: MAINNET.BSCSCAN_API,
  BSCSCAN_API_TOKEN: MAINNET.BSCSCAN_API_TOKEN,
  TRXSCAN_API: MAINNET.TRXSCAN_API,
  MATIC_API: MAINNET.MATIC_API,
  MATIC_API_TOKEN: MAINNET.MATIC_API_TOKEN,
  AVAX_API: MAINNET.AVAX_API,
  AVAX_API_TOKEN: MAINNET.AVAX_API_TOKEN,
  ARB_RPC: MAINNET.ARB_RPC,
  OP_RPC: MAINNET.OP_RPC,
  BASE_RPC: MAINNET.BASE_RPC,
  ARB_EXPLORER: MAINNET.ARB_EXPLORER,
  OP_EXPLORER: MAINNET.OP_EXPLORER,
  BASE_EXPLORER: MAINNET.BASE_EXPLORER,
  ETHERSCAN_V2_API: MAINNET.ETHERSCAN_V2_API,
  BSCTRACE_RPC: MAINNET.BSCTRACE_RPC,
  etherscankey,
  bscscankey,
  noderealKey,
  ETH_EXPLORER: MAINNET.ETH_EXPLORER,
  BSC_EXPLORER: MAINNET.BSC_EXPLORER,
  TRX_EXPLORER: MAINNET.TRX_EXPLORER,
  BTC_EXPLORER: MAINNET.BTC_EXPLORER,
  MATIC_EXPLORER: MAINNET.MATIC_EXPLORER,
  AVAX_EXPLORER: MAINNET.AVAX_EXPLORER,
  priceChartUrl,
  walletConnectId,
  transakKey,
  cyptosecretkey,
  /** Rango aggregator — add rangoApiKey to .env (https://rango.exchange/) */
  rangoApiKey,

  // swap (mainnet contracts)
  defaultLogo: 'https://bscscan.com//images/main/empty-token.png',
  BNB_WBNB: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
  BNBRouter: '0x10ED43C718714eb63d5aA57B78B54704E256024E',
  BNBFactory: '0xcA143Ce32Fe78f1f7019d7d551a6402fC5350c73',
  BnbNetwork: 56,
  MATICNetwork: 137,
  /** Wrapped MATIC on Polygon (Rango / token lists). */
  MATIC_WMATIC: '0x0d500B1d8E8eF31E21e41449F6B9cdc0514',
  // BSC testnet (chain 97) — PancakeSwap v2 on testnet
  BNB_TESTNET_RPC: 'https://data-seed-prebsc-1-s1.binance.org:8545/',
  BNB_TESTNET_Router: '0xD99D1c33F9fC3444f810f4eB64B2D0a361183470',
  BNB_TESTNET_Factory: '0x6725F303b657a9451d8BA641348b6761A640FA7',
  BNB_TESTNET_WBNB: '0xae13d989daC2f0dEbFf460aC112a837C89BAa7cd',
  BnbTestnetNetwork: 97,
  ETHRouter: '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D',
  ETHFactory: '0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f',
  WETHADDRESS: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
  ETHNetwork: 1,
  liqutityfee: 0.2,
  liqutityfeePancake: 0.25,
  liqutityfeeBiswap: 0.02,
};
