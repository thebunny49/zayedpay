import '@walletconnect/react-native-compat';
import {Core} from '@walletconnect/core';
import {Web3Wallet} from '@walletconnect/web3wallet';
import {buildApprovedNamespaces, getSdkError} from '@walletconnect/utils';
import {ICore} from '@walletconnect/types';
import 'react-native-get-random-values';
import {WalletConstants} from '../../../../../config/Wallet/WalletConstants';
import isEmpty from '../../../../../Global/Helper/isEmpty';
import {EIP155_SIGNING_METHODS} from './WalletConfig';

const EIP155_SUPPORTED_CHAINS = [
  'eip155:1',
  'eip155:11155111',
  'eip155:5',
  'eip155:56',
  'eip155:97',
  'eip155:137',
  'eip155:43114',
  'eip155:10',
  'eip155:420',
];
export let provider;
export let core = ICore;

//Step 1: set provider
export async function createWeb3Wallet() {
  core = new Core({
    projectId: WalletConstants.walletConnectId,
  });
  try {
    const web3wallet = await Web3Wallet.init({
      core,
      metadata: {
        name: 'FintecX Wallet',
        description: 'FintecX Wallet to interface with Dapps',
        url: 'https://wallet.fintecxtechnologies.com/',
        icons: [],
      },
    });
    provider = web3wallet;

    return {
      result: web3wallet,
      status: true,
    };
  } catch (e) {
    console.log('e in createWeb3Wallet', e);
    return {
      result: null,
      status: false,
    };
  }
}

//Step 2: make connection entry using wallet connect wc: url
export async function pairConnection(param) {
  try {
    await core.pairing.pair({uri: param});
    return {
      status: true,
    };
  } catch (e) {
    console.log('e on pairConnection', e);
    return {
      status: false,
    };
  }
}

//Step 3: Approve Connection or Reject Connection
export async function approveSession(session_proposal_result, walletAddress) {
  try {
    const address = walletAddress || global.walletAddressForConnectWallet;
    if (!address) {
      console.log('approveSession: no EVM wallet address');
      return {result: null, status: false};
    }

    const {id, params} = session_proposal_result;
    const {relays} = params;

    const accounts = EIP155_SUPPORTED_CHAINS.map(
      chain => `${chain}:${address}`,
    );

    const supportedNamespaces = {
      eip155: {
        chains: EIP155_SUPPORTED_CHAINS,
        methods: Object.values(EIP155_SIGNING_METHODS),
        events: ['chainChanged', 'accountsChanged'],
        accounts,
      },
    };

    const namespaces = buildApprovedNamespaces({
      proposal: params,
      supportedNamespaces,
    });

    const session = await provider?.approveSession({
      id,
      relayProtocol: relays?.[0]?.protocol,
      namespaces,
    });

    if (!isEmpty(session?.peer?.metadata)) {
      return {
        result: session?.peer?.metadata,
        status: true,
      };
    }

    return {result: null, status: false};
  } catch (e) {
    console.log('e on approveSession', e);
    return {
      result: null,
      status: false,
    };
  }
}
export async function rejectSession(param) {
  try {
    await provider.rejectSession({
      id: param.id,
      reason: getSdkError('USER_REJECTED_METHODS'),
    });
  } catch (e) {
    console.log('e on rejectSession', e);
  }
}

//Disconnect Session
export async function disconnectWallet(topic) {
  try {
    await provider.disconnectSession({
      topic: topic,
      reason: getSdkError('USER_DISCONNECTED'),
    });
  } catch (e) {
    console.log('error on disconnectWallet', e);
  }
}
