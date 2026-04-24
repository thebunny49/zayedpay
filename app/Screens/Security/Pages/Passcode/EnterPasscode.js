import React, {useContext, useState, useEffect} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  StyleSheet,
  BackHandler,
  ScrollView,
  StatusBar,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import {useFocusEffect} from '@react-navigation/native';
import Toast from 'react-native-simple-toast';
import moment from 'moment';
import AppPasscode from '../../../../Global/Components/AppPasscode';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import {useDispatch, useSelector} from 'react-redux';
import {
  addWallet,
  setPassWrongAttempt,
  setSecurityTimer,
} from '../../../../Redux/Actions/walletDetailsAction';
import {getBalance} from '../../../../BlockChainActions/getBalance';
import {updateCurrencyData} from '../../../../api/Actions';
import {selectedCurrencyList} from '../../../../Redux/Actions/selectedcurrencyListAction';
import isEmpty from '../../../../Global/Helper/isEmpty';

const EnterPasscode = props => {
  const dispatch = useDispatch();
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);
  const passcodeValue = useSelector(state => state.passcodeReducer.passcode);
  const biometricStatus = useSelector(
    state => state.biometricReducer.biometricStatus,
  );
  const securityTimer = useSelector(
    state => state.securityTimerReducer.securityTimerDate,
  );
  const wrongAttemptCount = useSelector(
    state => state.passcodeWrongAttemptReducer.wrongAttempt,
  );

  //wallet
  const defaultCurrencyRedux = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );

  const walletDetails = useSelector(state => state.walletReducer.walletList);

  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );

  const [yourPasscode, setYourPasscode] = useState('');
  const [savedDuration, setSavedDuration] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [pinValues, setPinValues] = useState('');

  const dateTime = Date.now();
  const currentDuration = new Date(moment(dateTime).format());

  useEffect(() => {
    if (savedDuration != undefined && savedDuration != '') {
      // Calculate the time difference in milliseconds
      const timeDifference =
        new Date(currentDuration) - new Date(savedDuration);
      // Calculate the difference in seconds
      const secondsDifference = Math.floor(timeDifference / 1000);
      if (secondsDifference != undefined) {
        if (secondsDifference > 0 && secondsDifference < 60) {
          setSeconds(60 - secondsDifference);
          setIsRunning(true);
        } else {
          setWrongAttempt(0);
        }
      }
    }
  }, [savedDuration]);

  useEffect(() => {
    let timerInterval;
    if (isRunning) {
      timerInterval = setInterval(() => {
        setSeconds(prevSeconds => {
          if (prevSeconds > 0) {
            return prevSeconds - 1;
          } else {
            saveSecurityTime(0);
            setWrongAttempt(0);
            setIsRunning(false);
          }
          return prevSeconds;
        });
      }, 1000);
    }
    return () => {
      clearInterval(timerInterval);
    };
  }, [seconds, isRunning]);

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        BackHandler.exitApp();
        return true;
      };
      // Add Event Listener for hardwareBackPress
      BackHandler.addEventListener('hardwareBackPress', onBackPress);
      getPasscodeStatus();
      getSavedTime();
      return () => {
        // Once the Screen gets blur Remove Event Listener
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, []),
  );

  useEffect(() => {
    if (pinValues?.length == 6) {
      if (yourPasscode != pinValues) {
        setWrongAttempt(1);
        Toast.show('Passcode does not match!');
      } else if (yourPasscode == pinValues) {
        const routes = props.navigation.getState()?.routes;
        const prevRoute = routes[routes.length - 2];
        if (
          prevRoute.name == 'Splash' ||
          prevRoute.name == 'BiometricScreen' ||
          prevRoute.name == 'EnterPasscode'
        ) {
          props.navigation.navigate('WalletHome');
        } else {
          props.navigation.navigate(prevRoute.name);
        }
      }
    }
  }, [pinValues]);

  useFocusEffect(
    React.useCallback(() => {
      if (!isEmpty(defaultCurrencyRedux?.Code) && !isEmpty(walletDetails)) {
        getWalletData();
      }
      return () => {};
    }, [defaultCurrencyRedux?.Code, selectedWalletIndex, walletDetails]),
  );

  //get passcode status
  const getPasscodeStatus = () => {
    setYourPasscode(passcodeValue);
  };

  const saveSecurityTime = val => {
    dispatch(setSecurityTimer(val?.toString()));
  };

  const setWrongAttempt = val => {
    if (wrongAttemptCount?.length == 0) {
      dispatch(setPassWrongAttempt(val));
    } else {
      dispatch(setPassWrongAttempt(val == 0 ? 0 : wrongAttemptCount + val));
      if (wrongAttemptCount == 5) {
        setSeconds(60);
        setIsRunning(true);
        saveSecurityTime(new Date(moment(dateTime).format()));
      }
    }
  };

  const getSavedTime = () => {
    if (securityTimer != undefined) {
      setSavedDuration(new Date(moment(securityTimer).format()));
    }
  };

  async function fetchBalance(data) {
    const {currencyList = []} = await getFiatPriceandImage(data);
    for (let i = 0; i < currencyList.length; i++) {
      const {balance, accurateBal} = await getBalance(data[i]);
      currencyList[i].balance = parseFloat(balance);
      currencyList[i].accurateBal = accurateBal;
    }
    return {res: currencyList};
  }

  const getFiatPriceandImage = async data => {
    try {
      let partDta = [];
      data?.map((item, index) => {
        partDta.push({
          contractAddress: item?.contractAddress,
          currencySymbol: item?.currencySymbol,
          imgUrl: item?.imgUrl,
          fiatVal: item?.fiatVal,
          capId: item?.capId,
        });
      });
      let params = {
        fiatSymbol: defaultCurrencyRedux?.symbol,
        walletArr: partDta,
      };
      if (!isEmpty(params?.walletArr)) {
        const {currencyListRes = []} = await updateCurrencyData(params);
        for (var c = 0; c < data.length; c++) {
          data[c].imgUrl =
            currencyListRes[c]?.imgUrl == '' ? '' : currencyListRes[c]?.imgUrl;
          data[c].fiatVal = currencyListRes[c]?.fiatVal ?? data[c]?.fiatVal ?? 0;
        }

        dispatch(selectedCurrencyList(data));
        return {
          currencyList: data,
        };
      } else {
        return {
          currencyList: [],
        };
      }
    } catch (err) {
      console.log(err, 'err on getFiatPriceandImage');
      return {
        currencyList: Array.isArray(data) ? data : [],
      };
    }
  };
  //getting selected wallet details
  const getWalletData = async () => {
    let filteredDisabledData = [];
    walletDetails[selectedWalletIndex]?.map((paramData, paramIndex) => {
      if (paramData?.tokenType == 'ERC20' || paramData?.tokenType == 'BEP20') {
        global.walletAddressForConnectWallet = paramData?.walletaddress;
        global.privatKeyForConnectWallet = paramData?.privKey;
      }
      if (paramData.enabledStatus == true) {
        filteredDisabledData.push(paramData);
      }
    });

    try {
      const {res} = await fetchBalance(filteredDisabledData);
      dispatch(selectedCurrencyList(res));
    } catch (e) {}
  };

  return (
    <SafeAreaView style={style.container}>
      {/* <StatusBar
        barStyle={global?.themeData == false ? 'dark-content' : 'light-content'}
        backgroundColor={theme.background}
      /> */}

      <ScrollView>
        <View style={{marginTop: 30, alignItems: 'center'}}>
          <Icon
            type={AppIcons.MaterialCommunityIcons}
            name={'lock-open-check'}
            color={theme.primary}
            size={160}
          />
          <Text
            style={{
              marginTop: 10,
              color: theme.text,
              fontFamily: Fonts.Bold,
              fontSize: 20,
            }}>
            Enter your passcode to unlock
          </Text>
          <View
            style={{
              marginHorizontal: 20,
              flexDirection: 'row',
              marginTop: 10,
              backgroundColor: theme.cardBackground,
              alignItems: 'center',
              padding: 5,
            }}>
            {seconds == 0 ? (
              <Text
                style={{
                  fontFamily: Fonts.semiBold,
                  fontSize: 14,
                  marginHorizontal: 40,
                  color: Colors.GREY,
                  textAlign: 'center',
                }}>
                Provides the extra security when using the app
              </Text>
            ) : (
              <Text
                style={{
                  fontFamily: Fonts.semiBold,
                  fontSize: 14,
                  marginHorizontal: 40,
                  color: Colors.RED,
                  textAlign: 'center',
                }}>
                The application will be unlocked{'\n'}after {seconds} seconds
              </Text>
            )}
          </View>
        </View>

        <View style={{marginTop: 20}}>
          <AppPasscode
            setPin={setPinValues}
            pin={pinValues}
            correctPin={yourPasscode}
            disabled={seconds == 0 ? false : true}
            navigation={props.navigation}
            fingerStatus={biometricStatus}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
export default EnterPasscode;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    seperatorLine: {
      height: 1,
      backgroundColor: Colors.GREY,
    },
    passcodeTxt: {
      alignSelf: 'center',
      marginTop: '30%',
      color: theme.text,
      fontSize: 20,
      fontFamily: Fonts.Bold,
    },
  });
