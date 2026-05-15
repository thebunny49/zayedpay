import React, {useContext, useState, useEffect, useMemo} from 'react';
import {BackHandler, SafeAreaView, ScrollView, Text, View} from 'react-native';

import {useFocusEffect} from '@react-navigation/native';
import ReactNativeBiometrics, {
  ReactNativeBiometricsLegacy,
} from 'react-native-biometrics';
import ToggleSwitch from 'toggle-switch-react-native';
import {Fonts} from '../../../assets/Fonts/Fonts';
import themeContext from '../../../Global/Theme/themeContext';
import {Colors} from '../../../Global/Theme/Colors';
//Components
import AppHeader from '../../../Global/Components/AppHeader';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {useDispatch, useSelector} from 'react-redux';
import {setBiometric} from '../../../Redux/Actions/walletDetailsAction';
import Toast from 'react-native-simple-toast';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../localization/DirectionProvider';

const SecurityHome = props => {
  //theme config
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {rowDirection, textAlign, isRtl} = useDirection();
  const dispatch = useDispatch();
  const [passcodeStatus, setPasscodeStatus] = useState(false);
  const [biometricStatus, setBiometricStatus] = useState(false);
  const [isbiometric, setbiometricState] = useState();
  const biometricStatusRedux = useSelector(
    state => state.biometricReducer.biometricStatus,
  );
  const passcodeStatusRedux = useSelector(
    state => state.passcodeReducer.passcode,
  );

  useEffect(() => {
    ReactNativeBiometricsLegacy.isSensorAvailable().then(resultObject => {
      const {available, biometryType} = resultObject;
      if (available && biometryType === ReactNativeBiometricsLegacy.TouchID) {
      } else if (
        available &&
        biometryType === ReactNativeBiometricsLegacy.FaceID
      ) {
      } else if (available && biometryType === 'Biometrics') {
        setbiometricState(1);
      } else {
        setbiometricState(0);
      }
    });
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      getBiometricStatus();
      return () => {};
    }, [biometricStatusRedux]),
  );

  //get Notification status from db
  const getBiometricStatus = () => {
    setBiometricStatus(biometricStatusRedux);
  };

  //local db to save notification enable disable status
  const saveBiometricStatus = value => {
    dispatch(setBiometric(value));
    Toast.showWithGravity(
      value
        ? t('security.biometricEnabled')
        : t('security.biometricDisabled'),
      Toast.LONG,
      Toast.CENTER,
    );
  };

  useFocusEffect(
    React.useCallback(() => {
      getPasscodeStatus();
      return () => {};
    }, [passcodeStatusRedux]),
  );

  //get passcode status
  const getPasscodeStatus = () => {
    if (passcodeStatusRedux?.length == 0) {
      setPasscodeStatus(false);
    } else {
      setPasscodeStatus(true);
    }
  };

  return (
    <>
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: Colors.PRIMARY,
        }}
      />

      <AppHeader name={t('security.title')} leftImage={'back'} />
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: theme.background,
        }}>
        <ScrollView>
          <View style={{marginHorizontal: 10}}>
            <View
              style={{
                marginTop: 20,
                flexDirection: rowDirection,
                alignItems: 'center',
                backgroundColor: theme.PrimaryCardColor,
                marginHorizontal: 10,
                paddingHorizontal: 10,
                paddingVertical: 10,
                borderRadius: 10,
                elevation: 5,
                shadowColor: Colors.GREY,
                shadowOffset: {width: 0, height: 2},
              }}>
              <View style={{flex: 0.15}}>
                <View
                  style={{
                    backgroundColor: theme.PrimaryCardColor,
                    borderRadius: 50,
                    padding: 10,
                    alignSelf: 'flex-start',
                  }}>
                  <Icon
                    type={AppIcons.FontAwesome5}
                    name={'lock'}
                    color={theme.text}
                    size={20}
                  />
                </View>
              </View>
              <View style={{flex: 0.75, marginHorizontal: 10}}>
                <Text
                  style={{
                    fontFamily: Fonts.semiBold,
                    color: theme.text,
                    fontSize: 14,
                    textAlign,
                  }}>
                  {t('security.passcode')}
                </Text>
              </View>
              <View style={{flex: 0.1}}>
                <View style={{alignSelf: isRtl ? 'flex-start' : 'flex-end'}}>
                  <ToggleSwitch
                    isOn={passcodeStatus}
                    onColor={theme.primary}
                    offColor={Colors.GREY}
                    circleColor={Colors.WHITE}
                    size="medium"
                    onToggle={value => {
                      setPasscodeStatus(value);
                      if (value == true) {
                        props.navigation.navigate('SetPasscodeAfterCreate');
                      } else {
                        props.navigation.navigate('DisablePasscodeAfterCreate');
                      }
                    }}
                  />
                </View>
              </View>
            </View>

            {isbiometric != 0 && (
              <View
                style={{
                  marginTop: 20,
                  flexDirection: rowDirection,
                  alignItems: 'center',
                  backgroundColor: theme.PrimaryCardColor,
                  marginHorizontal: 10,
                  paddingHorizontal: 10,
                  paddingVertical: 10,
                  borderRadius: 10,
                  elevation: 5,
                  shadowColor: Colors.GREY,
                  shadowOffset: {width: 0, height: 2},
                  bottom: 10,
                }}>
                <View style={{flex: 0.15}}>
                  <View
                    style={{
                      backgroundColor: Colors.PRIMARY,
                      borderRadius: 50,
                      padding: 10,
                      alignSelf: 'flex-start',
                    }}>
                    <Icon
                      type={AppIcons.Entypo}
                      name={'fingerprint'}
                      color={Colors?.WHITE}
                      size={20}
                    />
                  </View>
                </View>
                <View style={{flex: 0.75, marginHorizontal: 10}}>
                  <Text
                    style={{
                      fontFamily: Fonts.semiBold,
                      color: theme.text,
                      fontSize: 14,
                      textAlign,
                    }}>
                    {t('security.fingerprint')}
                  </Text>
                </View>
                <View style={{flex: 0.1}}>
                  <View style={{alignSelf: isRtl ? 'flex-start' : 'flex-end'}}>
                    <ToggleSwitch
                      isOn={biometricStatus}
                      onColor={theme.primary}
                      offColor={Colors.GREY}
                      circleColor={Colors.WHITE}
                      size="medium"
                      onToggle={value => {
                        setBiometricStatus(value);
                        saveBiometricStatus(value);
                      }}
                    />
                  </View>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
};

export default SecurityHome;
