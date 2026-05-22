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
import AppPasscode from '../../../../Global/Components/AppPasscode';
import AppMainHeader from '../../../../Global/Components/AppMainHeader';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import {useSelector} from 'react-redux';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../../localization/DirectionProvider';

const EnterPasscodePhrase = props => {
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {textAlign, rowDirection} = useDirection();
  const style = styles(theme);

  const passcodeStatus = useSelector(state => state.passcodeReducer.passcode);
  const [enteredPin, setEnteredPin] = useState('');
  const [yourPasscode, setYourPasscode] = useState('');

  const cardBg = theme.PrimaryCardColor || theme.cardBackground;
  const borderColor = theme.theme === 'dark' ? '#2D3440' : '#E8ECF2';
  const iconBg =
    theme.theme === 'dark' ? 'rgba(4, 89, 186, 0.22)' : Colors.CARDCOLOR;

  useFocusEffect(
    React.useCallback(() => {
      setYourPasscode(passcodeStatus || '');
      const onBackPress = () => {
        props.navigation.goBack();
        return true;
      };
      BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => {
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, [passcodeStatus, props.navigation]),
  );

  useEffect(() => {
    if (enteredPin.length !== 6) {
      return;
    }
    if (yourPasscode !== enteredPin) {
      setEnteredPin('');
      Toast.show(t('security.enterPasscodePhrase.mismatch'));
    } else {
      props.navigation.navigate('ShowWalletPhrase');
    }
  }, [enteredPin, yourPasscode, props.navigation, t]);

  return (
    <>
      <SafeAreaView style={styles.topInset} />
      <SafeAreaView style={style.container}>
        <AppMainHeader
          name={t('security.enterPasscodePhrase.headerTitle')}
          leftImage="backMain"
        />
        <StatusBar
          barStyle={theme?.theme === 'light' ? 'dark-content' : 'light-content'}
          backgroundColor={theme.background}
        />
        <View style={style.contentWrap}>
          <View style={style.topContent}>
            <View
              style={[
                style.iconWrap,
                {backgroundColor: iconBg, borderColor},
              ]}>
              <Icon
                type={AppIcons.Feather}
                name="file-text"
                color={Colors.PRIMARY}
                size={28}
              />
            </View>
            <Text style={[style.title, {color: theme.text, textAlign}]}>
              {t('security.enterPasscodePhrase.title')}
            </Text>
            <Text style={[style.subtitle, {textAlign}]}>
              {t('security.enterPasscodePhrase.subtitle')}
            </Text>
          </View>

          <View
            style={[
              style.tipCard,
              {
                flexDirection: rowDirection,
                backgroundColor: cardBg,
                borderColor,
              },
            ]}>
            <Icon
              type={AppIcons.Feather}
              name="shield"
              size={16}
              color={Colors.PRIMARY}
            />
            <Text style={[style.tipText, {textAlign}]}>
              {t('security.enterPasscodePhrase.helper')}
            </Text>
          </View>

          <View style={style.passcodeSection}>
            <Text style={[style.progressLabel, {color: theme.text, textAlign}]}>
              {t('security.enterPasscodePhrase.progress', {
                count: enteredPin?.length || 0,
              })}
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
      </SafeAreaView>
    </>
  );
};

export default EnterPasscodePhrase;

const styles = theme =>
  StyleSheet.create({
    topInset: {
      flex: 0,
      backgroundColor: Colors.PRIMARY,
    },
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    contentWrap: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 16,
    },
    topContent: {
      marginTop: 24,
      alignItems: 'center',
      paddingHorizontal: 8,
    },
    iconWrap: {
      width: 64,
      height: 64,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
    },
    title: {
      marginTop: 16,
      fontSize: 22,
      fontFamily: Fonts.Bold,
    },
    subtitle: {
      marginTop: 8,
      fontFamily: Fonts.Medium,
      fontSize: 14,
      color: Colors.GREY,
      lineHeight: 21,
      maxWidth: 320,
    },
    tipCard: {
      alignItems: 'flex-start',
      gap: 10,
      marginTop: 20,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
    },
    tipText: {
      flex: 1,
      fontFamily: Fonts.Medium,
      fontSize: 12,
      lineHeight: 18,
      color: Colors.GREY,
    },
    passcodeSection: {
      flex: 1,
      marginTop: 28,
      alignItems: 'center',
    },
    progressLabel: {
      fontFamily: Fonts.semiBold,
      fontSize: 14,
      marginBottom: 14,
    },
    passcodeWrap: {
      width: '100%',
      paddingHorizontal: 4,
    },
  });
