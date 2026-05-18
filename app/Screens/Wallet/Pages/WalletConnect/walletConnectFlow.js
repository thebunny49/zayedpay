import {EventRegister} from 'react-native-event-listeners';
import {
  approveSession,
  createWeb3Wallet,
  pairConnection,
  provider,
  rejectSession,
} from './Actions/HandleInitialization';

export const WC_EVENTS = {
  SESSION_PROPOSAL: 'wcSessionProposal',
  SESSION_CONNECTED: 'wcSessionConnected',
  SESSION_FAILED: 'wcSessionFailed',
  SESSION_REJECTED: 'wcSessionRejected',
};

let initPromise = null;
let proposalListenerAttached = false;

function onSessionProposal(proposal) {
  EventRegister.emit(WC_EVENTS.SESSION_PROPOSAL, proposal);
}

function attachProposalListener() {
  if (proposalListenerAttached || !provider) {
    return;
  }
  provider.on('session_proposal', onSessionProposal);
  proposalListenerAttached = true;
}

export async function ensureWalletConnectReady() {
  if (provider) {
    attachProposalListener();
    return true;
  }
  if (initPromise) {
    return initPromise;
  }
  initPromise = (async () => {
    const {status} = await createWeb3Wallet();
    if (status) {
      attachProposalListener();
      return true;
    }
    return false;
  })();
  return initPromise;
}

export async function pairWalletConnect(uri) {
  const ready = await ensureWalletConnectReady();
  if (!ready) {
    EventRegister.emit(WC_EVENTS.SESSION_FAILED, {
      message: 'WalletConnect failed to initialize',
    });
    return false;
  }
  try {
    const {status} = await pairConnection(uri);
    if (!status) {
      EventRegister.emit(WC_EVENTS.SESSION_FAILED, {
        message: 'Could not pair with dApp',
      });
    }
    return status;
  } catch (e) {
    EventRegister.emit(WC_EVENTS.SESSION_FAILED, {
      message: e?.message || 'Pairing failed',
    });
    return false;
  }
}

export async function approveWalletConnect(proposal, walletAddress) {
  const result = await approveSession(proposal, walletAddress);
  if (result?.status) {
    EventRegister.emit(WC_EVENTS.SESSION_CONNECTED, result);
  } else {
    EventRegister.emit(WC_EVENTS.SESSION_FAILED, {
      message: 'Could not approve connection',
    });
  }
  return result;
}

export async function rejectWalletConnect(proposal) {
  if (proposal) {
    await rejectSession(proposal);
  }
  EventRegister.emit(WC_EVENTS.SESSION_REJECTED);
}
