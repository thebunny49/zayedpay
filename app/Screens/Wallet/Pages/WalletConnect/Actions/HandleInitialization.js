import '@walletconnect/react-native-compat';
import {Core} from '@walletconnect/core';
import {Web3Wallet} from '@walletconnect/web3wallet';
import {getSdkError} from '@walletconnect/utils';
import {ICore} from '@walletconnect/types';
import 'react-native-get-random-values';
import {WalletConstants} from '../../../../../config/Wallet/WalletConstants';
import isEmpty from '../../../../../Global/Helper/isEmpty';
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
export async function approveSession(session_proposal_result) {
  try {
    let session;
    const {id, params} = session_proposal_result;
    const {requiredNamespaces, relays} = params;

    if (session_proposal_result) {
      const namespaces = {};
      Object.keys(requiredNamespaces).forEach(key => {
        const accounts = [];
        requiredNamespaces[key]?.chains?.map(chain => {
          [global.walletAddressForConnectWallet].map(acc =>
            accounts.push(`${chain}:${acc}`),
          );
        });

        namespaces[key] = {
          accounts,
          methods: requiredNamespaces[key]?.methods,
          events: requiredNamespaces[key]?.events,
        };
      });

      session = await provider?.approveSession({
        id,
        relayProtocol: relays[0]?.protocol,
        namespaces,
      });
    }
    if (!isEmpty(session?.peer?.metadata)) {
      return {
        result: session?.peer?.metadata,
        status: true,
      };
    }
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
