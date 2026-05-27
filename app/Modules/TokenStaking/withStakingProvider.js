import React from 'react';
import {StakingConnectionProvider} from './context/StakingConnectionContext';

/** Wraps staking screens so wallet connection state is shared in the module. */
export function withStakingProvider(ScreenComponent) {
  const Wrapped = props => (
    <StakingConnectionProvider>
      <ScreenComponent {...props} />
    </StakingConnectionProvider>
  );
  Wrapped.displayName = `WithStakingProvider(${
    ScreenComponent.displayName || ScreenComponent.name || 'Screen'
  })`;
  return Wrapped;
}
