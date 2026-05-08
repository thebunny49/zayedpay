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

const SettingsHome = props => {
  //theme config
  const theme = useContext(themeContext);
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
        <AppMainHeader name={'Settings'} leftImage={'backMain'} />
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{marginHorizontal: 10}}>
            <TouchableWithoutFeedback
              onPress={() => {
                props.navigation.navigate('WalletList');
              }}>
              <View
                style={{
                  marginTop: 10,
                  flexDirection: 'row',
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
                    }}>
                    Wallet
                  </Text>
                  {walletDetails?.length != 0 && (
                    <Text
                      style={{
                        fontFamily: Fonts.Medium,
                        color: theme.greenText,
                        fontSize: 12,
                      }}>
                      {walletDetails?.[0]?.walletName?.slice(0, 20)}
                    </Text>
                  )}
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
            </TouchableWithoutFeedback>
            <View style={{marginTop: 15, marginHorizontal: 10}}>
              <Text
                style={{
                  fontFamily: Fonts.semiBold,
                  color: theme.text,
                  fontSize: 14,
                }}>
                Preference
              </Text>
            </View>
            <TouchableWithoutFeedback
              onPress={() => {
                props.navigation.navigate('SecurityHome');
              }}>
              <View
                style={{
                  marginTop: 10,
                  flexDirection: 'row',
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
                    }}>
                    Security
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Medium,
                      color: theme.greenText,
                      fontSize: 12,
                    }}>
                    Biometric and Passcode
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
            </TouchableWithoutFeedback>

            {/* <TouchableWithoutFeedback onPress={() => {}}>
              <View
                style={{
                  marginTop: 10,
                  flexDirection: 'row',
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
                  flexDirection: 'row',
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
                  flexDirection: 'row',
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
                    }}>
                    Currency
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Medium,
                      color: theme.greenText,
                      fontSize: 12,
                    }}>
                    Choose Default Fiat Currency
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
            </TouchableWithoutFeedback>

            {/* <TouchableWithoutFeedback onPress={() => {}}>
              <View
                style={{
                  marginTop: 10,
                  flexDirection: 'row',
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
                  flexDirection: 'row',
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
                    }}>
                    Query Form
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Medium,
                      color: theme.greenText,
                      fontSize: 12,
                    }}>
                    Raise Your Queries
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
            </TouchableWithoutFeedback>

            <TouchableWithoutFeedback
              onPress={() => {
                props.navigation.navigate('AboutUs');
              }}>
              <View
                style={{
                  marginTop: 10,
                  flexDirection: 'row',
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
                    }}>
                    About Us
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.Medium,
                      color: theme.greenText,
                      fontSize: 12,
                    }}>
                    About ZayedPay Wallet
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
            </TouchableWithoutFeedback>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
};

export default SettingsHome;
