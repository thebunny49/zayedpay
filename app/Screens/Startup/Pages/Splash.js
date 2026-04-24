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
} from 'react-native';
import themeContext from '../../../Global/Theme/themeContext';
import {Images} from '../../../assets/Images/Images';
import {useFocusEffect} from '@react-navigation/native';
import {RESULTS} from 'react-native-permissions';
import {sleep} from '../../../Global/Helper/Sleep';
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
      dispatch(setDefaultCurrency(fiatDataList[0]));
      // if (Platform.OS == 'android') {
      //   checkPermissions();
      // }
      getWalletData();

      return () => {};
    }, [walletList]),
  );

  useFocusEffect(
    React.useCallback(() => {
      SwapTokenList();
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

  //check if user is created a wallet already if not means calls getUserToken
  const getWalletData = async () => {
    if (walletList != undefined && walletList?.length != 0) {
      getPasscodeStatus();
    } else {
      await sleep(3000);
      props.navigation.navigate('Onboarding', {
        bannerdata: bannerdata,
      });
    }
  };

  //get passcode status
  const getPasscodeStatus = async () => {
    if (biometricStatus) {
      await sleep(3000);
      props.navigation.navigate('BiometricScreen');
    } else if (passcodeValue?.length == 6 && !biometricStatus) {
      await sleep(3000);
      props.navigation.navigate('EnterPasscode');
    } else if (passcodeValue?.length == 0 && !biometricStatus) {
      await sleep(3000);
      props.navigation.navigate('WalletHome');
    }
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
