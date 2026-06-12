import React, {useContext, useState, useEffect} from 'react';
import {Text, View, StyleSheet, StatusBar} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import Toast from 'react-native-simple-toast';
import AppPasscode from '../../../../Global/Components/AppPasscode';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import {useDispatch} from 'react-redux';
import {setPasscode} from '../../../../Redux/Actions/walletDetailsAction';
import {useTranslation} from 'react-i18next';

const VerifyPasscode = props => {
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);
  const dispatch = useDispatch();
  const {t} = useTranslation();

  //for pinview component
  const [enteredPin, setEnteredPin] = useState('');
  const prevPin = props?.route?.params?.passcode;
  const prevPage = props?.route?.params?.prevPage;

  const routes = props.navigation.getState()?.routes;

  const prevRoute = routes[routes.length - 3];
  console.log(prevRoute, 'prevRoute+++');
  useEffect(() => {
    if (enteredPin.length == 6) {
      if (enteredPin != prevPin) {
        setEnteredPin('');
        Toast.show(t('security.verifyPasscode.mismatch'));
      } else {
        saveUserPasscode();
      }
    }
  }, [enteredPin, prevPin, t]);

  //local db to save passcode
  const saveUserPasscode = () => {
    dispatch(setPasscode(enteredPin));
    if (prevRoute?.name == 'Onboarding2') {
      props.navigation.navigate(prevPage);
    } else if (prevRoute?.name == 'Onboarding') {
      props.navigation.navigate(prevPage);
    } else {
      Toast.show(t('security.verifyPasscode.enabledSuccess'));
      props.navigation.navigate('SecurityHome');
    }
  };

  return (
    <View style={style.container}>
      <StatusBar
        barStyle={theme?.theme == 'light' ? 'dark-content' : 'light-content'}
        backgroundColor={theme.background}
      />
      <View style={style.contentWrap}>
        <View style={style.topContent}>
          <View style={style.iconWrap}>
            <Icon
              type={AppIcons.Ionicons}
              name={'checkmark-done-outline'}
              color={theme.text}
              size={28}
            />
          </View>
          <Text style={style.title}>{t('security.verifyPasscode.title')}</Text>
          <Text style={style.subtitle}>
            {t('security.verifyPasscode.subtitle')}
          </Text>
        </View>

        <View style={style.passcodeSection}>
          <Text style={style.progressLabel}>
            {t('security.verifyPasscode.progress', {count: enteredPin?.length || 0})}
          </Text>
          <Text style={style.helperText}>
            {t('security.verifyPasscode.helper')}
          </Text>
          <View style={style.passcodeWrap}>
            <AppPasscode
              setPin={setEnteredPin}
              pin={enteredPin}
              correctPin={prevPin}
              fingerStatus={false}
            />
          </View>
        </View>
      </View>
    </View>
  );
};
export default VerifyPasscode;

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
      maxWidth: 300,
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
      color: Colors.GREY,
      marginBottom: 12,
    },
    passcodeWrap: {
      backgroundColor: 'transparent',
      borderRadius: 20,
      width: '100%',
      paddingTop: 2,
      paddingHorizontal: 4,
    },
  });
