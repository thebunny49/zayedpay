import React, {useContext, useState, useEffect} from 'react';
import {
  SafeAreaView,
  ScrollView,
  Text,
  View,
  TouchableWithoutFeedback,
  Image,
} from 'react-native';
import {Colors} from '../../../Global/Theme/Colors';
import themeContext from '../../../Global/Theme/themeContext';

import {useFocusEffect} from '@react-navigation/native';
import {EventRegister} from 'react-native-event-listeners';
import ToggleSwitch from 'toggle-switch-react-native';
import {Fonts} from '../../../assets/Fonts/Fonts';
import AppHeader from '../../../Global/Components/AppHeader';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {useDispatch, useSelector} from 'react-redux';
import isEmpty from '../../../Global/Helper/isEmpty';
import AppMainHeader from '../../../Global/Components/AppMainHeader';
import {Images} from '../../../assets/Images/Images';
import {useTranslation} from 'react-i18next';
import LanguageSwitcher from '../../../localization/LanguageSwitcher';
import {useDirection} from '../../../localization/DirectionProvider';

const SettingsHome = props => {
  //theme config
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {rowDirection, textAlign, isRtl} = useDirection();
  const chevronName = isRtl ? 'chevron-left' : 'chevron-right';
  const [mode, setMode] = useState(
    global.themeData != null &&
      (global.themeData == 'false' || global.themeData == false)
      ? false
      : global.themeData == null
      ? false
      : true,
  );

  const dispatch = useDispatch();
  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const notificationStatus = useSelector(
    state => state.notificationStatusReducer.notificationStatus,
  );
  const [walletDetails, setWalletDetails] = useState([]);
  useFocusEffect(
    React.useCallback(() => {
      if (!isEmpty(walletList)) {
        getWalletData();
      }
      return () => {};
    }, [selectedWalletIndex, walletList]),
  );

  //getting selected wallet details
  const getWalletData = () => {
    if (selectedWalletIndex.length == 0) {
      //for first time create wallet
      setWalletDetails(walletList[0]);
    } else {
      //after select a wallet
      setWalletDetails(walletList[selectedWalletIndex]);
    }
  };

  //for push notification
  const [pushcheck, setPushCheck] = useState(false);

  // useEffect(() => {
  //   getNotificationStatus();
  // }, [notificationStatus]);

  // //get Notification status from db
  // const getNotificationStatus = () => {
  //   setPushCheck(notificationStatus);
  // };

  // //local db to save notification enable disable status
  // const saveNotificationStatus = value => {
  //   dispatch(setNotificationStatus(value));
  // };

  return (
    <>
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: Colors.PRIMARY,
        }}
      />
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: theme.background,
        }}>
        <AppMainHeader name={t('settings.title')} leftImage={'backMain'} />
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{marginHorizontal: 10}}>
            <TouchableWithoutFeedback
              onPress={() => {
                props.navigation.navigate('WalletList');
              }}>
              <View
                style={{
                  marginTop: 10,
                  flexDirection: rowDirection,
                  alignItems: 'center',
                  backgroundColor: theme.PrimaryCardColor,
                  marginHorizontal: 10,
                  paddingVertical: 10,
                  borderRadius: 10,
                  elevation: 1,
                  shadowColor: Colors.GREY,
                  shadowOffset: {width: 0, height: 2},
                }}>
                <View style={{flex: 0.15}}>
                  <View
                    style={{
                      padding: 10,
                      alignSelf: 'flex-start',
                    }}>
                    {theme.theme != 'dark' ? (
                      <Image
                        source={Images.Wallet}
                        style={{
                          height: 30,
                          width: 30,
                          resizeMode: 'contain',
                          // tintColor: theme.text,
                        }}
                      />
                    ) : (
                      <Image
                        source={Images.DarkWallet}
                        style={{
                          height: 30,
                          width: 30,
                          resizeMode: 'contain',
                          // tintColor: theme.text,
                        }}
                      />
                    )}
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
                    {t('settings.walletTitle')}
                  </Text>
                  {walletDetails?.length != 0 && (
                    <Text
                      style={{
                        fontFamily: Fonts.Medium,
                        color: theme.greenText,
                        fontSize: 12,
                        textAlign,
                      }}>
                      {walletDetails?.[0]?.walletName?.slice(0, 20)}
                    </Text>
                  )}
                </View>
                <View style={{flex: 0.1}}>
                  <View style={{alignSelf: isRtl ? 'flex-start' : 'flex-end'}}>
                    <Icon
                      type={AppIcons.EvilIcons}
                      name={chevronName}
                      color={theme.text}
                      size={30}
                    />
                  </View>
                </View>
              </View>
            </TouchableWithoutFeedback>
            <View style={{marginTop: 15, marginHorizontal: 10}}>
              <Text
                style={{
                  fontFamily: Fonts.semiBold,
                  color: theme.text,
                  fontSize: 14,
                  textAlign,
                }}>
                {t('settings.preference')}
              </Text>
            </View>
            <View
              style={{
                marginTop: 10,
                flexDirection: rowDirection,
                alignItems: 'center',
                backgroundColor: theme.PrimaryCardColor,
                marginHorizontal: 10,
                paddingVertical: 10,
                borderRadius: 10,
                elevation: 1,
                shadowColor: Colors.GREY,
                shadowOffset: {width: 0, height: 2},
              }}>
              <View style={{flex: 0.15}}>
                <View
                  style={{
                    padding: 10,
                    alignSelf: 'flex-start',
                  }}>
                  {theme.theme != 'dark' ? (
                    <Image
                      source={Images.Currencys}
                      style={{
                        height: 30,
                        width: 30,
                        resizeMode: 'contain',
                      }}
                    />
                  ) : (
                    <Image
                      source={Images.DarkCurreny}
                      style={{
                        height: 30,
                        width: 30,
                        resizeMode: 'contain',
                      }}
                    />
                  )}
                </View>
              </View>
              <View style={{flex: 0.45, marginHorizontal: 10}}>
                <Text
                  style={{
                    fontFamily: Fonts.semiBold,
                    color: theme.text,
                    fontSize: 14,
                    marginBottom: 2,
                    textAlign,
                  }}>
                  {t('settings.languageLabel')}
                </Text>
                <Text
                  style={{
                    fontFamily: Fonts.Medium,
                    color: theme.greenText,
                    fontSize: 12,
                    textAlign,
                  }}>
                  {t('settings.languageDescription')}
                </Text>
              </View>
              <View style={{flex: 0.4, alignItems: isRtl ? 'flex-start' : 'flex-end'}}>
                <LanguageSwitcher compact />
              </View>
            </View>
            <TouchableWithoutFeedback
              onPress={() => {
                props.navigation.navigate('SecurityHome');
              }}>
              <View
                style={{
                  marginTop: 10,
                  flexDirection: rowDirection,
                  alignItems: 'center',
                  backgroundColor: theme.PrimaryCardColor,
                  marginHorizontal: 10,
                  paddingVertical: 10,
                  borderRadius: 10,
                  elevation: 1,
                  shadowColor: Colors.GREY,
                  shadowOffset: {width: 0, height: 2},
                }}>
                <View style={{flex: 0.15}}>
                  <View
                    style={{
                      padding: 10,
                      alignSelf: 'flex-start',
                    }}>
                    {theme.theme != 'dark' ? (
                      <Image
                        source={Images.security}
                        style={{
                          height: 30,
                          width: 30,
                          resizeMode: 'contain',
                          // tintColor: theme.text,
                        }}
                      />
                    ) : (
                      <Image
                        source={Images.DarkSecurity}
                        style={{
                          height: 30,
                          width: 30,
                          resizeMode: 'contain',
                          // tintColor: theme.text,
                        }}
                      />
                    )}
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
                    {t('settings.securityTitle')}
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Medium,
                      color: theme.greenText,
                      fontSize: 12,
                      textAlign,
                    }}>
                    {t('settings.securityDescription')}
                  </Text>
                </View>
                <View style={{flex: 0.1}}>
                  <View style={{alignSelf: isRtl ? 'flex-start' : 'flex-end'}}>
                    <Icon
                      type={AppIcons.EvilIcons}
                      name={chevronName}
                      color={theme.text}
                      size={30}
                    />
                  </View>
                </View>
              </View>
            </TouchableWithoutFeedback>

            {/* <TouchableWithoutFeedback onPress={() => {}}>
              <View
                style={{
                  marginTop: 10,
                  flexDirection: rowDirection,
                  alignItems: 'center',
                  backgroundColor: theme.PrimaryCardColor,
                  marginHorizontal: 10,
                  paddingVertical: 10,
                  borderRadius: 10,
                  elevation: 1,
                  shadowColor: Colors.GREY,
                  shadowOffset: {width: 0, height: 2},
                }}>
                <View style={{flex: 0.15}}>
                  <View
                    style={{
                      padding: 10,
                      alignSelf: 'flex-start',
                    }}>
                    {theme.theme != 'dark' ? (
                      <Image
                        source={Images.notification}
                        style={{height: 30, width: 30, resizeMode: 'contain'}}
                      />
                    ) : (
                      <Image
                        source={Images.DarkNotification}
                        style={{height: 30, width: 30, resizeMode: 'contain'}}
                      />
                    )}
                  </View>
                </View>
                <View style={{flex: 0.75, marginHorizontal: 10}}>
                  <Text
                    style={{
                      fontFamily: Fonts.semiBold,
                      color: theme.text,
                      fontSize: 14,
                    }}>
                    Notifications
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Medium,
                      color: theme.greenText,
                      fontSize: 12,
                    }}>
                    Allow push | notifications
                  </Text>
                </View>
                <View style={{flex: 0.1}}>
                  <View style={{alignSelf: 'flex-end', marginRight: 10}}>
                    <ToggleSwitch
                      isOn={pushcheck}
                      circleColor={Colors.WHITE}
                      onColor={Colors.TOGGLECOLOR}
                      offColor={Colors.GREY}
                      size="medium"
                      onToggle={value => {
                        // setPushCheck(value);
                        // saveNotificationStatus(value);
                      }}
                    />
                  </View>
                </View>
              </View>
            </TouchableWithoutFeedback> */}

            {/* <TouchableWithoutFeedback
              onPress={() => {
                props.navigation.navigate('WalletConnect');
              }}>
              <View
                style={{
                  marginTop: 10,
                  flexDirection: rowDirection,
                  alignItems: 'center',
                  backgroundColor: theme.PrimaryCardColor,
                  marginHorizontal: 10,
                  paddingVertical: 10,
                  borderRadius: 10,
                  elevation: 1,
                  shadowColor: Colors.GREY,
                  shadowOffset: {width: 0, height: 2},
                }}>
                <View style={{flex: 0.15}}>
                  <View
                    style={{
                      padding: 10,
                      alignSelf: 'flex-start',
                    }}>
                    {theme.theme != 'dark' ? (
                      <Image
                        source={Images.walletConnect}
                        style={{height: 30, width: 30, resizeMode: 'contain'}}
                      />
                    ) : (
                      <Image
                        source={Images.DarkWalletConnect}
                        style={{height: 30, width: 30, resizeMode: 'contain'}}
                      />
                    )}
                  </View>
                </View>
                <View style={{flex: 0.75, marginHorizontal: 10}}>
                  <Text
                    style={{
                      fontFamily: Fonts.semiBold,
                      color: theme.text,
                      fontSize: 14,
                    }}>
                    Wallet Connect
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Medium,
                      color: theme.greenText,
                      fontSize: 12,
                    }}>
                    Connect your wallet using wallet connect.
                  </Text>
                </View>
                <View style={{flex: 0.1}}>
                  <View style={{alignSelf: 'flex-end'}}>
                    <Icon
                      type={AppIcons.EvilIcons}
                      name={'chevron-right'}
                      color={theme.text}
                      size={30}
                    />
                  </View>
                </View>
              </View>
            </TouchableWithoutFeedback> */}

            <TouchableWithoutFeedback
              onPress={() => {
                props.navigation.navigate('SelectFiatCurrency');
              }}>
              <View
                style={{
                  marginTop: 10,
                  flexDirection: rowDirection,
                  alignItems: 'center',
                  backgroundColor: theme.PrimaryCardColor,
                  marginHorizontal: 10,
                  paddingVertical: 10,
                  borderRadius: 10,
                  elevation: 1,
                  shadowColor: Colors.GREY,
                  shadowOffset: {width: 0, height: 2},
                }}>
                <View style={{flex: 0.15}}>
                  <View
                    style={{
                      padding: 10,
                      alignSelf: 'flex-start',
                    }}>
                    {theme.theme != 'dark' ? (
                      <Image
                        source={Images.Currencys}
                        style={{
                          height: 30,
                          width: 30,
                          resizeMode: 'contain',
                          // tintColor: theme.text,
                        }}
                      />
                    ) : (
                      <Image
                        source={Images.DarkCurreny}
                        style={{
                          height: 30,
                          width: 30,
                          resizeMode: 'contain',
                          // tintColor: theme.text,
                        }}
                      />
                    )}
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
                    {t('settings.currencyTitle')}
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Medium,
                      color: theme.greenText,
                      fontSize: 12,
                      textAlign,
                    }}>
                    {t('settings.currencyDescription')}
                  </Text>
                </View>
                <View style={{flex: 0.1}}>
                  <View style={{alignSelf: isRtl ? 'flex-start' : 'flex-end'}}>
                    <Icon
                      type={AppIcons.EvilIcons}
                      name={chevronName}
                      color={theme.text}
                      size={30}
                    />
                  </View>
                </View>
              </View>
            </TouchableWithoutFeedback>

            {/* <TouchableWithoutFeedback onPress={() => {}}>
              <View
                style={{
                  marginTop: 10,
                  flexDirection: rowDirection,
                  alignItems: 'center',
                  backgroundColor: theme.PrimaryCardColor,
                  marginHorizontal: 10,
                  paddingVertical: 10,
                  borderRadius: 10,
                  elevation: 1,
                  shadowColor: Colors.GREY,
                  shadowOffset: {width: 0, height: 2},
                }}>
                <View style={{flex: 0.15}}>
                  <View
                    style={{
                      padding: 10,
                      alignSelf: 'flex-start',
                    }}>
                    {theme.theme != 'dark' ? (
                      <Image
                        source={Images.Appearances}
                        style={{
                          height: 30,
                          width: 30,
                          resizeMode: 'contain',
                          // tintColor: theme.text,
                        }}
                      />
                    ) : (
                      <Image
                        source={Images.DarkAppearance}
                        style={{
                          height: 30,
                          width: 30,
                          resizeMode: 'contain',
                          // tintColor: theme.text,
                        }}
                      />
                    )}
                  </View>
                </View>
                <View style={{flex: 0.75, marginHorizontal: 10}}>
                  <Text
                    style={{
                      fontFamily: Fonts.semiBold,
                      color: theme.text,
                      fontSize: 14,
                    }}>
                    Appearance
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Medium,
                      color: theme.greenText,
                      fontSize: 12,
                    }}>
                    Dark Mode
                  </Text>
                </View>
                <View style={{flex: 0.1}}>
                  <View style={{alignSelf: 'flex-end', marginRight: 10}}>
                    <ToggleSwitch
                      isOn={mode}
                      onColor={Colors.TOGGLECOLOR}
                      offColor={Colors.GREY}
                      circleColor={Colors.WHITE}
                      size="medium"
                      onToggle={value => {
                        setMode(value);
                        EventRegister.emit('changeTheme', value);
                      }}
                    />
                  </View>
                </View>
              </View>
            </TouchableWithoutFeedback> */}
            <TouchableWithoutFeedback
              onPress={() => {
                props.navigation.navigate('Support');
              }}>
              <View
                style={{
                  marginTop: 10,
                  flexDirection: rowDirection,
                  alignItems: 'center',
                  backgroundColor: theme.PrimaryCardColor,
                  marginHorizontal: 10,
                  paddingVertical: 10,
                  borderRadius: 10,
                  elevation: 1,
                  shadowColor: theme.greenText,
                  shadowOffset: {width: 0, height: 2},
                }}>
                <View style={{flex: 0.15}}>
                  <View
                    style={{
                      padding: 10,
                      alignSelf: 'flex-start',
                    }}>
                    {theme.theme != 'dark' ? (
                      <Image
                        source={Images.Query}
                        style={{
                          height: 30,
                          width: 30,
                          resizeMode: 'contain',
                          // tintColor: theme.text,
                        }}
                      />
                    ) : (
                      <Image
                        source={Images.DarkQuery}
                        style={{
                          height: 30,
                          width: 30,
                          resizeMode: 'contain',
                          // tintColor: theme.text,
                        }}
                      />
                    )}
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
                    {t('settings.queryTitle')}
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Medium,
                      color: theme.greenText,
                      fontSize: 12,
                      textAlign,
                    }}>
                    {t('settings.queryDescription')}
                  </Text>
                </View>
                <View style={{flex: 0.1}}>
                  <View style={{alignSelf: isRtl ? 'flex-start' : 'flex-end'}}>
                    <Icon
                      type={AppIcons.EvilIcons}
                      name={chevronName}
                      color={theme.text}
                      size={30}
                    />
                  </View>
                </View>
              </View>
            </TouchableWithoutFeedback>

            <TouchableWithoutFeedback
              onPress={() => {
                props.navigation.navigate('BlankScreen');
              }}>
              <View
                style={{
                  marginTop: 10,
                  flexDirection: rowDirection,
                  alignItems: 'center',
                  backgroundColor: theme.PrimaryCardColor,
                  marginHorizontal: 10,
                  paddingVertical: 10,
                  borderRadius: 10,
                  elevation: 1,
                  shadowColor: Colors.GREY,
                  shadowOffset: {width: 0, height: 2},
                }}>
                <View style={{flex: 0.15}}>
                  <View
                    style={{
                      padding: 10,
                      alignSelf: 'flex-start',
                    }}>
                    <Image
                      source={
                        theme.theme != 'dark'
                          ? Images.walletConnect
                          : Images.DarkWalletConnect
                      }
                      style={{
                        height: 30,
                        width: 30,
                        resizeMode: 'contain',
                      }}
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
                    {t('settings.blankScreenTitle')}
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Medium,
                      color: theme.greenText,
                      fontSize: 12,
                      textAlign,
                    }}>
                    {t('settings.blankScreenDescription')}
                  </Text>
                </View>
                <View style={{flex: 0.1}}>
                  <View style={{alignSelf: isRtl ? 'flex-start' : 'flex-end'}}>
                    <Icon
                      type={AppIcons.EvilIcons}
                      name={chevronName}
                      color={theme.text}
                      size={30}
                    />
                  </View>
                </View>
              </View>
            </TouchableWithoutFeedback>

            <TouchableWithoutFeedback
              onPress={() => {
                props.navigation.navigate('AboutUs');
              }}>
              <View
                style={{
                  marginTop: 10,
                  flexDirection: rowDirection,
                  alignItems: 'center',
                  backgroundColor: theme.PrimaryCardColor,
                  marginHorizontal: 10,
                  paddingVertical: 10,
                  borderRadius: 10,
                  elevation: 1,
                  shadowColor: theme.greenText,
                  shadowOffset: {width: 0, height: 2},
                }}>
                <View style={{flex: 0.15}}>
                  <View
                    style={{
                      padding: 10,
                      alignSelf: 'flex-start',
                    }}>
                    {theme.theme != 'dark' ? (
                      <Image
                        source={Images.About}
                        style={{
                          height: 30,
                          width: 30,
                          resizeMode: 'contain',
                          // tintColor: theme.text,
                        }}
                      />
                    ) : (
                      <Image
                        source={Images.DarkAbout}
                        style={{
                          height: 30,
                          width: 30,
                          resizeMode: 'contain',
                          // tintColor: theme.text,
                        }}
                      />
                    )}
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
                    {t('settings.aboutUsTitle')}
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Medium,
                      color: theme.greenText,
                      fontSize: 12,
                      textAlign,
                    }}>
                    {t('settings.aboutUsDescription')}
                  </Text>
                </View>
                <View style={{flex: 0.1}}>
                  <View style={{alignSelf: isRtl ? 'flex-start' : 'flex-end'}}>
                    <Icon
                      type={AppIcons.EvilIcons}
                      name={chevronName}
                      color={theme.text}
                      size={30}
                    />
                  </View>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
};

export default SettingsHome;
