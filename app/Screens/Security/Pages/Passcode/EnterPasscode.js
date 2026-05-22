import React, {useContext, useState, useEffect} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  StyleSheet,
  BackHandler,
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
import {useTranslation} from 'react-i18next';

const EnterPasscode = props => {
  const dispatch = useDispatch();
  //theme config
  const theme = useContext(themeContext);
  const {t, i18n} = useTranslation();
  const isRtl = i18n.resolvedLanguage?.startsWith('ar');
  const textAlign = isRtl ? 'right' : 'left';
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
          Toast.show(t('security.enterPasscode.mismatch'));
      } else if (yourPasscode == pinValues) {
        const routes = props.navigation.getState()?.routes;
        const prevRoute = routes?.[routes.length - 2];
        if (
          !prevRoute ||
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

  return (
    <SafeAreaView style={style.container}>
      <StatusBar
        barStyle={theme?.theme == 'light' ? 'dark-content' : 'light-content'}
        backgroundColor={theme.background}
      />
      <View style={style.contentWrap}>
        <View style={style.topContent}>
          <View style={style.iconWrap}>
            <Icon
              type={AppIcons.Ionicons}
              name={'lock-closed-outline'}
              color={theme.text}
              size={28}
            />
          </View>
          <Text style={[style.title, {textAlign}]}>
            {t('security.enterPasscode.title')}
          </Text>
          <Text style={style.subtitle}>
            {t('security.enterPasscode.subtitle')}
          </Text>
        </View>

        <View style={style.passcodeSection}>
          <Text style={[style.progressLabel, {textAlign}]}>
            {t('security.enterPasscode.progress', {count: pinValues?.length || 0})}
          </Text>
          <Text
            style={[
              style.helperText,
              {
                color: seconds == 0 ? Colors.GREY : Colors.RED,
                textAlign,
              },
            ]}>
            {seconds == 0
              ? t('security.enterPasscode.biometricHint')
              : t('security.enterPasscode.tryAgainIn', {seconds})}
          </Text>
          <View style={style.passcodeWrap}>
            <AppPasscode
              setPin={setPinValues}
              pin={pinValues}
              correctPin={yourPasscode}
              disabled={seconds == 0 ? false : true}
              navigation={props.navigation}
              fingerStatus={biometricStatus}
            />
          </View>
        </View>
      </View>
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
    contentWrap: {
      flex: 1,
      paddingHorizontal: 24,
      paddingTop: 8,
      paddingBottom: 8,
    },
    topContent: {
      marginTop: '16%',
      alignItems: 'center',
    },
    iconWrap: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.04)',
      borderWidth: 1,
      borderColor: 'rgba(0, 0, 0, 0.06)',
    },
    title: {
      marginTop: 16,
      color: theme.text,
      fontSize: 30,
      fontFamily: Fonts.semiBold,
      letterSpacing: 0.3,
    },
    subtitle: {
      marginTop: 8,
      fontFamily: Fonts.Medium,
      fontSize: 16,
      color: Colors.GREY,
      textAlign: 'center',
      lineHeight: 23,
      width: '100%',
      maxWidth: 320,
      alignSelf: 'center',
    },
    passcodeSection: {
      flex: 1,
      marginTop: 36,
      alignItems: 'center',
    },
    progressLabel: {
      fontFamily: Fonts.semiBold,
      fontSize: 15,
      color: theme.text,
      marginBottom: 5,
    },
    helperText: {
      fontFamily: Fonts.Medium,
      fontSize: 13,
      marginBottom: 12,
      textAlign: 'center',
    },
    passcodeWrap: {
      backgroundColor: 'transparent',
      borderRadius: 20,
      width: '100%',
      paddingTop: 2,
      paddingHorizontal: 4,
    },
  });
