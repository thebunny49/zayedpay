'use strict';
import {etherscankey, bscscankey, transakKey, cyptosecretkey} from '@env';
let mode = true; //Live
let ETH_RPC;
let BNB_RPC;
let UPRO_RPC;
let TRX_RPC;
let MATIC_RPC;
let ETHERSCAN_API;
let ETHERSCAN_API_TOKEN;
let ETH_EXPLORER;
let BSCSCAN_API;
let BSCSCAN_API_TOKEN;
let BSC_EXPLORER;
let TRX_EXPLORER;
let MATIC_EXPLORER;
let MATIC_API;
let MATIC_API_TOKEN;
let AVAX_RPC;
let AVAX_EXPLORER;
let AVAX_API;
let AVAX_API_TOKEN;
let TRXSCAN_API;
let BTC_EXPLORER;
let priceChartUrl;
let walletConnectId;
let apiURl;
let btcApiUrl;

if (mode) {
  //for our apis
  apiURl = 'https://crywalletbackend.fastsolution.cloud';
  btcApiUrl = 'https://btcapi.fxstwallet.com';
  //rpc urls
  // Hardcoded testnets for transaction testing
  ETH_RPC = 'https://ethereum-sepolia.publicnode.com';
  BNB_RPC = 'https://bsc-testnet.publicnode.com/';
  TRX_RPC = 'https://api.trongrid.io';
  UPRO_RPC = 'https://mainnet-rpc.ultraproscan.io';
  MATIC_RPC = 'https://polygon-rpc.com';
  AVAX_RPC = 'https://api.avax.network/ext/bc/C/rpc';

  // explorer urls
  ETH_EXPLORER = 'https://sepolia.etherscan.io/tx/';
  BSC_EXPLORER = 'https://testnet.bscscan.com/tx/';
  TRX_EXPLORER = 'https://tronscan.org/#/transaction/';
  MATIC_EXPLORER = 'https://polygonscan.com/tx/';
  AVAX_EXPLORER = 'https://snowtrace.io/tx/';
  BTC_EXPLORER = 'https://www.blockchain.com/explorer/transactions/btc/';

  //transaction history api urls
  ETHERSCAN_API =
    'https://api-sepolia.etherscan.io/api?module=account&action=txlist&address=';
  ETHERSCAN_API_TOKEN =
    'https://api-sepolia.etherscan.io/api?module=account&action=tokentx&contractaddress=';
  BSCSCAN_API =
    'https://api-testnet.bscscan.com/api?module=account&action=txlist&address=';
  BSCSCAN_API_TOKEN =
    'https://api-testnet.bscscan.com/api?module=account&action=tokentx&contractaddress=';
  TRXSCAN_API = 'https://api.trongrid.io/v1/accounts/';
  MATIC_API =
    'https://api.polygonscan.com/api?module=account&action=txlist&address=';
  MATIC_API_TOKEN =
    'https://api.polygonscan.com/api?module=account&action=tokentx&contractaddress=';
  AVAX_API =
    'https://api.routescan.io/v2/network/mainnet/evm/43114/etherscan/api?module=account&action=txlist&address=';
  AVAX_API_TOKEN =
    'https://api.routescan.io/v2/network/mainnet/evm/43114/etherscan/api?module=account&action=tokentx&contractaddress=';

  priceChartUrl = 'https://api.coingecko.com/api/v3';
  walletConnectId = '91d5456e89678ef73f3b9d27337a8dbc';
} else {
  //for our apis
  apiURl = 'https://fxwalletapi.wearedev.team';
  btcApiUrl = 'http://44.219.6.171:3000';
  //rpc urls
  ETH_RPC = 'https://ethereum-goerli.publicnode.com/';
  BNB_RPC = 'https://bsc-testnet.publicnode.com/';
  TRX_RPC = 'https://api.shasta.trongrid.io';
  UPRO_RPC = 'https://mainnet-rpc.ultraproscan.io';
  MATIC_RPC = 'https://rpc-mumbai.maticvigil.com';
  AVAX_RPC = 'https://api.avax-test.network/ext/bc/C/rpc';

  // explorer urls
  ETH_EXPLORER = ''; //https://goerli.etherscan.io/tx/
  BSC_EXPLORER = ''; //https://testnet.bscscan.com/tx/
  TRX_EXPLORER = 'https://shasta.tronscan.org/#/transaction/';
  MATIC_EXPLORER = 'https://mumbai.polygonscan.com/tx/';
  AVAX_EXPLORER = 'https://testnet.snowtrace.io/tx/';
  BTC_EXPLORER = 'https://www.blockchain.com/explorer/transactions/btc/';

  //transaction history api urls
  ETHERSCAN_API =
    'https://api-goerli.etherscan.io/api?module=account&action=txlist&address=';
  ETHERSCAN_API_TOKEN =
    'https://api-goerli.etherscan.io/api?module=account&action=tokentx&contractaddress=';
  BSCSCAN_API =
    'https://api-testnet.bscscan.com/api?module=account&action=txlist&address=';
  BSCSCAN_API_TOKEN =
    'https://api-testnet.bscscan.com/api?module=account&action=tokentx&contractaddress=';
  TRXSCAN_API = 'https://api.shasta.trongrid.io/v1/accounts/';
  MATIC_API =
    'https://api-testnet.polygonscan.com/api?module=account&action=txlist&address=';
  MATIC_API_TOKEN =
    'https://api.polygonscan.com/api?module=account&action=tokentx&contractaddress=';
  AVAX_API =
    'https://api.routescan.io/v2/network/testnet/evm/43113/etherscan/api?module=account&action=txlist&address=';
  AVAX_API_TOKEN =
    'https://api.routescan.io/v2/network/testnet/evm/43113/etherscan/api?module=account&action=tokentx&contractaddress=';

  priceChartUrl = 'https://api.coingecko.com/api/v3';
  walletConnectId = '91d5456e89678ef73f3b9d27337a8dbc';
}

export const WalletConstants = {
  version: '1.0.0',
  apiURl: apiURl,
  btcApiUrl: btcApiUrl,
  ETH_RPC: ETH_RPC,
  BNB_RPC: BNB_RPC,
  UPRO_RPC: UPRO_RPC,
  TRX_RPC: TRX_RPC,
  MATIC_RPC: MATIC_RPC,
  AVAX_RPC: AVAX_RPC,
  ETHERSCAN_API: ETHERSCAN_API,
  ETHERSCAN_API_TOKEN: ETHERSCAN_API_TOKEN,
  BSCSCAN_API: BSCSCAN_API,
  BSCSCAN_API_TOKEN: BSCSCAN_API_TOKEN,
  TRXSCAN_API: TRXSCAN_API,
  MATIC_API: MATIC_API,
  MATIC_API_TOKEN: MATIC_API_TOKEN,
  AVAX_API: AVAX_API,
  AVAX_API_TOKEN: AVAX_API_TOKEN,
  etherscankey: etherscankey,
  bscscankey: bscscankey,
  ETH_EXPLORER: ETH_EXPLORER,
  BSC_EXPLORER: BSC_EXPLORER,
  TRX_EXPLORER: TRX_EXPLORER,
  BTC_EXPLORER: BTC_EXPLORER,
  MATIC_EXPLORER: MATIC_EXPLORER,
  AVAX_EXPLORER: AVAX_EXPLORER,
  priceChartUrl: priceChartUrl,
  walletConnectId: walletConnectId,
  transakKey: transakKey,
  cyptosecretkey: cyptosecretkey,

  //swap
  defaultLogo: 'https://bscscan.com//images/main/empty-token.png',
  BNBRouter: '0x10ED43C718714eb63d5aA57B78B54704E256024E',
  BNBFactory: '0xcA143Ce32Fe78f1f7019d7d551a6402fC5350c73',
  BnbNetwork: 56,
  ETHRouter: '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D',
  ETHFactory: '0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f',
  WETHADDRESS: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
  ETHNetwork: 1,
  liqutityfee: 0.2,
  liqutityfeePancake: 0.25,
  liqutityfeeBiswap: 0.02,
};
