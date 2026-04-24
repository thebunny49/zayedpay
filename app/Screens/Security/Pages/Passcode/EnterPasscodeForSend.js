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
  setPassWrongAttempt,
  setSecurityTimer,
} from '../../../../Redux/Actions/walletDetailsAction';
import AppHeader from '../../../../Global/Components/AppHeader';

const EnterPasscodeForSend = props => {
  const dispatch = useDispatch();
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);
  const passcodeValue = useSelector(state => state.passcodeReducer.passcode);
  const securityTimer = useSelector(
    state => state.securityTimerReducer.securityTimerDate,
  );
  const wrongAttemptCount = useSelector(
    state => state.passcodeWrongAttemptReducer.wrongAttempt,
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
        props.navigation.navigate('WalletSend');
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
        props.navigation.navigate('ConfirmTransfer');
      }
    }
  }, [pinValues]);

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
    if (securityTimer[0]?.securityTimerDate != undefined) {
      setSavedDuration(
        new Date(moment(securityTimer[0]?.securityTimerDate).format()),
      );
    }
  };

  return (
    <SafeAreaView style={style.container}>
      <StatusBar
        barStyle={global?.themeData == false ? 'dark-content' : 'light-content'}
        backgroundColor={theme.background}
      />
      <AppHeader leftImage={'Transferback'} />

      <ScrollView>
        <View style={{alignItems: 'center'}}>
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
            Enter your passcode to Transfer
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
            fingerStatus={false}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
export default EnterPasscodeForSend;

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
