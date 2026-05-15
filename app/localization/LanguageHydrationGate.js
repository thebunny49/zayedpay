import React, {useContext, useEffect, useState} from 'react';
import {ActivityIndicator, SafeAreaView, StatusBar, View} from 'react-native';
import {hydrateStoredLanguage} from './i18n';
import {restartAppLayout} from './restartAppForLayout';
import themeContext from '../Global/Theme/themeContext';
import {Colors} from '../Global/Theme/Colors';

/**
 * Loads saved language and applies native RTL before any screen mounts.
 * If I18nManager is out of sync with Arabic/English, restarts once immediately
 * so the app never paints the main UI in a half-RTL state.
 */
const LanguageHydrationGate = ({children}) => {
  const [ready, setReady] = useState(false);
  const theme = useContext(themeContext);

  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      const {needsLayoutRestart: needsRestart} = await hydrateStoredLanguage();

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
    return (
      <>
        <SafeAreaView style={{flex: 0, backgroundColor: theme?.background ?? Colors.BLACK}} />
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: theme?.background ?? Colors.BLACK,
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <StatusBar
            barStyle={theme?.theme === 'light' ? 'dark-content' : 'light-content'}
            backgroundColor={theme?.background ?? Colors.BLACK}
          />
          <View style={{paddingTop: 12}}>
            <ActivityIndicator size="large" color={Colors.PRIMARY} />
          </View>
        </SafeAreaView>
      </>
    );
  }

  return children;
};

export default LanguageHydrationGate;
