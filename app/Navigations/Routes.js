import React, {useState, useEffect, Suspense} from 'react';
import {
  NavigationContainer,
  DarkTheme,
  DefaultTheme,
} from '@react-navigation/native';
import StackNavigator from './StackNavigator';
import WalletConnectHost from '../Screens/Wallet/Pages/WalletConnect/WalletConnectHost';
import {ActivityIndicator, StatusBar, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {EventRegister} from 'react-native-event-listeners';
import themeContext from '../Global/Theme/themeContext';
import theme from '../Global/Theme/theme';
import {getThemeStatus, saveTheme} from '../Global/Theme/setTheme';
import {enableFreeze, enableScreens} from 'react-native-screens';

enableScreens(true);
enableFreeze(true);

const Routes = () => {
  const [mode, setMode] = useState(false);
  const activeTheme = mode === true ? theme.dark : theme.light;

  useEffect(() => {
    checkThemeStatus();
  }, []);

  useEffect(() => {
    let eventListener = EventRegister.addEventListener('changeTheme', data => {
      setMode(data);
      saveTheme(data);
    });
    return () => {
      EventRegister.removeEventListener(eventListener);
    };
  }, []);

  const checkThemeStatus = async () => {
    const {status} = await getThemeStatus();
    setMode(status);
  };

  return (
    <>
      <SafeAreaView
        edges={['top']}
        style={{
          flex: 0,
          backgroundColor:
            mode === true ? theme.dark.background : theme.light.background,
        }}
      />
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={{
          flex: 1,
          backgroundColor:
            mode === true ? theme.dark.background : theme.light.background,
        }}>
        <themeContext.Provider value={mode === true ? theme.dark : theme.light}>
          <StatusBar
            translucent={false}
            barStyle={mode === true ? 'light-content' : 'dark-content'}
            backgroundColor={activeTheme.background}
          />
          <NavigationContainer
            theme={
              mode === true
                ? DarkTheme
                : {
                    ...DefaultTheme,
                    colors: {
                      ...DefaultTheme.colors,
                      background: activeTheme.background,
                      card: activeTheme.background,
                    },
                  }
            }>
            <Suspense
              fallback={
                <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
                  <ActivityIndicator size="large" />
                </View>
              }>
              <StackNavigator />
              <WalletConnectHost />
            </Suspense>
          </NavigationContainer>
        </themeContext.Provider>
      </SafeAreaView>
    </>
  );
};
export default Routes;
