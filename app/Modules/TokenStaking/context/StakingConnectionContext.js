import React, {createContext, useCallback, useContext, useMemo, useState} from 'react';
import {useDispatch} from 'react-redux';
import {activateWalletForConnect} from '../../../Global/Helper/activateWalletForConnect';

const StakingConnectionContext = createContext(null);

/** Shared across staking screens (each screen mounts its own Provider). */
export const stakingSession = {connected: null};

export function StakingConnectionProvider({children}) {
  const dispatch = useDispatch();
  const [connected, setConnected] = useState(stakingSession.connected);

  const connectWallet = useCallback(
    (walletList, walletIndex) => {
      const {ok, address} = activateWalletForConnect(
        walletList,
        walletIndex,
        dispatch,
      );
      if (!ok || !address) {
        return {ok: false};
      }
      const next = {address, walletIndex};
      stakingSession.connected = next;
      setConnected(next);
      return {ok: true, address};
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
