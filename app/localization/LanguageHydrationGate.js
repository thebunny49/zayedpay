import React, {useEffect, useState} from 'react';
import {getLanguageBootstrap} from './languageBootstrap';
import {restartAppLayout} from './restartAppForLayout';

/**
 * Waits for language bootstrap (started in index.js). No extra full-screen loader —
 * Splash handles branding so startup does not show two loading screens.
 */
const LanguageHydrationGate = ({children}) => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      const {needsLayoutRestart: needsRestart} = await getLanguageBootstrap();

      if (cancelled) {
        return;
      }

      if (needsRestart) {
        const restarted = restartAppLayout();
        if (restarted) {
          return;
        }
      }

      setReady(true);
    };

    bootstrap();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready) {
    return null;
  }

  return children;
};

export default LanguageHydrationGate;
