import React, {useContext, useEffect, useRef, useState} from 'react';
import {
  SafeAreaView,
  StyleSheet,
  StatusBar,
  Animated,
  Platform,
  ImageBackground,
  Image,
  View,
  BackHandler,
  InteractionManager,
} from 'react-native';
import themeContext from '../../../Global/Theme/themeContext';
import {Images} from '../../../assets/Images/Images';
import {useFocusEffect} from '@react-navigation/native';
import {RESULTS} from 'react-native-permissions';
import {waitMinSplash} from '../../../Global/Helper/minSplashDelay';
import {persistor} from '../../../Redux/store';
import {
  checkNotificationPermission,
  requestNotificationPermission,
} from '../../../Global/Services/Permission';
import {useDispatch, useSelector} from 'react-redux';
import {setDefaultCurrency} from '../../../Redux/Actions/walletDetailsAction';
import {fiatDataList} from '../../../BlockChainActions/WalletDatas';
import {windowHeight, windowWidth} from '../../../Global/Helper/HelperJSFunc';
import {SvgXml} from 'react-native-svg';
import {Colors} from '../../../Global/Theme/Colors';
import {BannerImageApi, SwapTokenListApi} from '../../../api/Actions';
import {TokenList} from '../../../Redux/Actions/tokenListAction';

const Splash = props => {
  const dispatch = useDispatch();
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);
  //check network
  const fadeAni = useRef(new Animated.Value(0)).current;

  const walletList = useSelector(state => state.walletReducer.walletList);
  const passcodeValue = useSelector(state => state.passcodeReducer.passcode);
  const biometricStatus = useSelector(
    state => state.biometricReducer.biometricStatus,
  );
  const [bannerdata, setBannerData] = useState([]);
  const splashStartedAt = useRef(Date.now());
  const navigatedRef = useRef(false);

  useEffect(() => {
    Animated.sequence([
      Animated.loop(
        Animated.sequence([
          Animated.timing(fadeAni, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(fadeAni, {
            toValue: 0.5,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
      ),
    ]).start();
  }, [fadeAni]);

  useFocusEffect(
    React.useCallback(() => {
      navigatedRef.current = false;
      splashStartedAt.current = Date.now();
      dispatch(setDefaultCurrency(fiatDataList[0]));
      getWalletData();

      return () => {};
    }, [walletList, passcodeValue, biometricStatus]),
  );

  useFocusEffect(
    React.useCallback(() => {
      // Defer swap token list — do not block splash navigation.
      const task = InteractionManager.runAfterInteractions(() => {
        SwapTokenList();
      });
      return () => task.cancel();
    }, []),
  );

  const SwapTokenList = async () => {
    try {
      const {status, data} = await SwapTokenListApi();
      console.log(data, 'data+++');

      if (status) {
        dispatch(TokenList(data));
      }
    } catch (e) {
      console.log(e, 'err on SwapTokenLiSwapTokenListstApi');
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        BackHandler.exitApp();
        return true;
      };
      // Add Event Listener for hardwareBackPress
      BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => {
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, []),
  );

  const checkPermissions = async () => {
    const checkPermission = await checkNotificationPermission();
    if (checkPermission !== RESULTS.GRANTED) {
      const request = await requestNotificationPermission();
      if (request !== RESULTS.GRANTED) {
      }
    }
  };

  const waitForPersist = () =>
    new Promise(resolve => {
      if (persistor.getState().bootstrapped) {
        resolve();
        return;
      }
      const unsub = persistor.subscribe(() => {
        if (persistor.getState().bootstrapped) {
          unsub();
          resolve();
        }
      });
    });

  const goTo = async routeName => {
    if (navigatedRef.current) {
      return;
    }
    navigatedRef.current = true;
    await waitMinSplash(splashStartedAt.current);
    props.navigation.replace(routeName, routeName === 'Onboarding' ? {bannerdata} : undefined);
  };

  //check if user is created a wallet already if not means calls getUserToken
  const getWalletData = async () => {
    await waitForPersist();

    if (walletList != undefined && walletList?.length != 0) {
      getPasscodeStatus();
    } else {
      goTo('Onboarding');
    }
  };

  //get passcode status
  const getPasscodeStatus = async () => {
    if (biometricStatus) {
      goTo('BiometricScreen');
      return;
    }
    if (passcodeValue?.length === 6) {
      goTo('EnterPasscode');
      return;
    }
    goTo('WalletHome');
  };

  return (
    <SafeAreaView style={style.container}>
      {/* <StatusBar barStyle={'dark-content'} backgroundColor={Colors.WHITE} /> */}
      <StatusBar
        barStyle={theme.theme == 'light' ? 'dark-content' : 'light-content'}
        backgroundColor={theme.background}
      />
      <ImageBackground
        source={Images.SplashBack1}
        style={{height: windowHeight, width: windowWidth}}
        resizeMode="cover">
        <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
          <Animated.View
            style={{
              opacity: fadeAni,
              height: 160,
              width: windowWidth,
              // resizeMode: 'contain',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            {/* <Images.TXTSPlash /> */}
            <Image
              source={Images.TXTFXST}
              style={{height: 80, width: '80%', resizeMode: 'contain'}}
            />
          </Animated.View>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
};
export default Splash;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
