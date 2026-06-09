import React from 'react';
import AppScreen from '../Global/Components/AppScreen';

export default function withAppScreen(Component, config = {}) {
  const {edges = ['top', 'left', 'right'], enabled = true} = config;

  if (!enabled) {
    return Component;
  }

  function ScreenWithSafeArea(props) {
    return (
      <AppScreen edges={edges}>
        <Component {...props} />
      </AppScreen>
    );
  }

  const name = Component.displayName || Component.name || 'Screen';
  ScreenWithSafeArea.displayName = `WithSafeArea(${name})`;
  return ScreenWithSafeArea;
}
