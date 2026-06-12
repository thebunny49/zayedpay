import React, {useContext, useState, useEffect, useRef} from 'react';
import {Text, View, StyleSheet, StatusBar} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import {useFocusEffect} from '@react-navigation/native';
import Toast from 'react-native-simple-toast';
import AppPasscode from '../../../../Global/Components/AppPasscode';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import {useDispatch, useSelector} from 'react-redux';
import {setPasscode} from '../../../../Redux/Actions/walletDetailsAction';
import {useTranslation} from 'react-i18next';

const DisablePasscode = props => {
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);
  const dispatch = useDispatch();
  const {t} = useTranslation();
  const [enteredPin, setEnteredPin] = useState('');
  const [yourPasscode, setYourPasscode] = useState('');
  const passcodeStatus = useSelector(state => state.passcodeReducer.passcode);

  useFocusEffect(
    React.useCallback(() => {
      getPasscodeStatus();
      return () => {};
    }, [passcodeStatus]),
  );

  useEffect(() => {
    if (enteredPin.length == 6) {
      if (yourPasscode != enteredPin) {
        setEnteredPin('');
        Toast.show(t('security.disablePasscode.oldPasscodeMismatch'));
      } else if (yourPasscode == enteredPin) {
        deletePasscode();
      }
    }
  }, [enteredPin, t, yourPasscode]);

  //local db to delete passcode
  const deletePasscode = () => {
    dispatch(setPasscode(''));
    console.log('delete passcode called');
    Toast.show(t('security.disablePasscode.disabledSuccess'));
    props.navigation.navigate('SecurityHome');
  };

  //get passcode status
  const getPasscodeStatus = () => {
    setYourPasscode(passcodeStatus);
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
              name={'lock-open-outline'}
              color={theme.text}
              size={28}
            />
          </View>
          <Text style={style.title}>{t('security.disablePasscode.title')}</Text>
          <Text style={style.subtitle}>
            {t('security.disablePasscode.subtitle')}
          </Text>
        </View>

        <View style={style.passcodeSection}>
          <Text style={style.progressLabel}>
            {t('security.disablePasscode.progress', {count: enteredPin?.length || 0})}
          </Text>
          <Text style={style.helperText}>
            {t('security.disablePasscode.helper')}
          </Text>
          <View style={style.passcodeWrap}>
            <AppPasscode
              setPin={setEnteredPin}
              pin={enteredPin}
              correctPin={yourPasscode}
              fingerStatus={false}
            />
          </View>
        </View>
      </View>
    </View>
  );
};
export default DisablePasscode;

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
