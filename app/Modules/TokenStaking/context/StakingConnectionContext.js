import React, {createContext, useCallback, useContext, useMemo, useState} from 'react';
import {useDispatch} from 'react-redux';
import {activateWalletForConnect} from '../../../Global/Helper/activateWalletForConnect';
import {getWalletSignEntry} from '../helpers/stakingWalletCredentials';

const StakingConnectionContext = createContext(null);

/** Shared across staking screens (each screen mounts its own Provider). */
export const stakingSession = {connected: null};

export function StakingConnectionProvider({children}) {
  const dispatch = useDispatch();
  const [connected, setConnected] = useState(stakingSession.connected);

  const connectWallet = useCallback(
    (walletList, walletIndex) => {
      const entry = getWalletSignEntry(walletList?.[walletIndex]);
      if (!entry?.walletaddress || !entry?.privKey) {
        return {ok: false};
      }
      activateWalletForConnect(walletList, walletIndex, dispatch);
      const next = {address: entry.walletaddress, walletIndex};
      stakingSession.connected = next;
      setConnected(next);
      return {ok: true, address: entry.walletaddress};
    },
    [dispatch],
  );

  const disconnect = useCallback(() => {
    stakingSession.connected = null;
    setConnected(null);
  }, []);

  const value = useMemo(
    () => ({connected, connectWallet, disconnect}),
    [connected, connectWallet, disconnect],
  );

  return (
    <StakingConnectionContext.Provider value={value}>
      {children}
    </StakingConnectionContext.Provider>
  );
}

export function useStakingConnection() {
  const ctx = useContext(StakingConnectionContext);
  if (!ctx) {
    throw new Error('useStakingConnection requires StakingConnectionProvider');
  }
  return ctx;
}
