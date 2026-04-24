import React, {useContext, useEffect} from 'react';
import Routes from './app/Navigations/Routes';
import {Provider} from 'react-redux';
import {TabContextProvider} from './app/Navigations/TabContent';
import {
  Platform,
  SafeAreaView,
  StatusBar,
  Image,
  ImageBackground,
  View,
} from 'react-native';
import {setupStore} from './app/Redux/store';
import persistStore from 'redux-persist/es/persistStore';
import {PersistGate} from 'redux-persist/integration/react';
import {useNetInfo} from '@react-native-community/netinfo';
import OfflineNotice from './app/Global/Services/OfflineNotice';
import {Images} from './app/assets/Images/Images';
import {SvgXml} from 'react-native-svg';
import {Colors} from './app/Global/Theme/Colors';
import themeContext from './app/Global/Theme/themeContext';

const persistor = persistStore(setupStore);
const App = () => {
  const netInfo = useNetInfo();
  const theme = useContext(themeContext);
  //check network

  const RenderLoader = () => {
    return (
      <>
        <SafeAreaView style={{flex: 0, backgroundColor: theme.background}} />
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: theme.background,
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          {/* <StatusBar
            barStyle={
              global?.themeData == false ? 'dark-content' : 'light-content'
            }
            backgroundColor={theme.background}
          /> */}
          <StatusBar
            barStyle={theme.theme == 'light' ? 'dark-content' : 'light-content'}
            backgroundColor={theme.background}
          />
          <ImageBackground
            source={Images.SplashBack1}
            style={{height: '100%', width: '100%'}}
            resizeMode="cover">
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'transparent',
              }}>
              <Image
                source={Images.TXTFXST}
                style={{height: 80, width: '80%', resizeMode: 'contain'}}
              />
            </View>
          </ImageBackground>
        </SafeAreaView>
      </>
    );
  };

  return (
    <Provider store={setupStore}>
      <PersistGate loading={RenderLoader()} persistor={persistor}>
        <TabContextProvider>
          {netInfo?.isConnected == false ? <OfflineNotice /> : <Routes />}
        </TabContextProvider>
      </PersistGate>
    </Provider>
  );
};
export default App;
