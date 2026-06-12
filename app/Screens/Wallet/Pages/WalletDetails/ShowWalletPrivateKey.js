import React, {useContext, useState} from 'react';
import {
  Dimensions,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  Share,
  BackHandler,
} from 'react-native';
import {Colors} from '../../../../Global/Theme/Colors';

import {Images} from '../../../../assets/Images/Images';
import themeContext from '../../../../Global/Theme/themeContext';
import QRCode from 'react-native-qrcode-svg';
import Clipboard from '@react-native-clipboard/clipboard';
import {useFocusEffect} from '@react-navigation/native';

import {useSelector} from 'react-redux';
import Toast from 'react-native-simple-toast';
import AppButton from '../../../../Global/Components/AppButton';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppHeader from '../../../../Global/Components/AppHeader';
import {useTranslation} from 'react-i18next';

const ShowWalletPrivateKey = props => {
  //redux
  const selectedWalletNameDetails = useSelector(
    state => state.walletNameEditReducer.walletName,
  );
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const winWidth = Dimensions.get('window').width;
  const [qrVisible, setQrVisible] = useState(false);

  const CopyAddress = () => {
    Toast.show(t('walletPrivateKey.copied'));
    Clipboard.setString(selectedWalletNameDetails.item.privKey);
  };

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        props.navigation.navigate('ShowWalletDetails');
      };
      // Add Event Listener for hardwareBackPress
      BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => {
        // Once the Screen gets blur Remove Event Listener
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, []),
  );

  return (
    <>
      <AppHeader name={t('walletPrivateKey.title')} leftImage={'walletDetails'} />
      <View
        style={{
          flex: 1,
          backgroundColor: theme.cardBackground,
        }}>
        <ScrollView>
          <View>
            <View
              style={{
                marginHorizontal: 20,
                marginTop: 30,
                flexDirection: 'row',
              }}>
              <Image
                source={Images.Alert}
                style={{width: 25, height: 25, marginTop: 5}}
              />
              <Text
                style={{
                  marginHorizontal: 10,
                  fontFamily: Fonts.Medium,
                  color: Colors.GREY,
                  fontSize: 12,
                }}>
                {t('walletPrivateKey.warningTop')}
              </Text>
            </View>
            <View
              style={{
                alignSelf: 'center',
                width: winWidth * 0.7,
                paddingHorizontal: 20,
                paddingVertical: 20,
                marginTop: 30,
                backgroundColor: Colors.WHITE,
                elevation: 5,
                shadowColor: Colors.GREY,
                shadowOffset: {width: 0, height: 2},
                borderRadius: 5,
              }}>
              {qrVisible == false ? (
                <TouchableOpacity onPress={() => setQrVisible(!qrVisible)}>
                  <Image
                    source={Images.EyeClose}
                    style={{
                      marginTop: 20,
                      width: 150,
                      height: 150,
                      alignSelf: 'center',
                    }}
                  />
                  <Text
                    style={{
                      textAlign: 'center',
                      marginTop: 30,
                      fontFamily: Fonts.semiBold,
                      color: Colors.BLACK,
                      fontSize: 12,
                    }}>
                    {t('walletPrivateKey.tapToShowQr')}
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={{alignSelf: 'center'}}>
                  <TouchableOpacity onPress={() => setQrVisible(!qrVisible)}>
                    <QRCode
                      value={selectedWalletNameDetails.item.privKey}
                      size={200}
                    />
                  </TouchableOpacity>
                </View>
              )}
            </View>
            <View style={{alignSelf: 'center'}}>
              <View
                style={{
                  marginTop: 10,
                  width: '90%',
                  backgroundColor: theme.background,
                  borderRadius: 5,
                  borderWidth: 0.4,
                  borderColor: Colors.GREY,
                  alignItems: 'center',
                }}>
                <Text
                  style={{
                    fontFamily: Fonts.Medium,
                    color: theme.text,
                    fontSize: 12,
                    padding: 15,
                  }}>
                  {qrVisible == false
                    ? '******'
                    : selectedWalletNameDetails.item.privKey}
                </Text>
              </View>
            </View>
            <View>
              <AppButton
                width={'60%'}
                borderRadius={25}
                marginBottom={5}
                marginTop={20}
                height={45}
                alignSelf={'center'}
                elevation={5}
                fontSize={14}
                backgroundColor={theme.primary}
                fontFamily={Fonts.semiBold}
                fontColor={theme.background}
                value={t('walletPrivateKey.copyButton')}
                onPress={() => {
                  CopyAddress();
                }}
              />
            </View>

            <View
              style={{
                marginTop: 20,
                flexDirection: 'row',
                marginHorizontal: 15,
              }}>
              <View style={{marginTop: 5}}>{/* <Images.Oval /> */}</View>
              <Text
                style={{
                  marginHorizontal: 15,
                  color: Colors.GREY,
                  fontFamily: Fonts.Medium,
                  fontSize: 12,
                }}>
                {t('walletPrivateKey.warningNoScreenshot')}
              </Text>
            </View>

            <View
              style={{
                marginTop: 10,
                flexDirection: 'row',
                marginHorizontal: 15,
              }}>
              <View style={{marginTop: 5}}>{/* <Images.Oval /> */}</View>
              <Text
                style={{
                  marginHorizontal: 15,
                  color: Colors.GREY,
                  fontFamily: Fonts.Medium,
                  fontSize: 12,
                }}>
                {t('walletPrivateKey.warningClipboard')}
              </Text>
            </View>

            <View
              style={{
                marginTop: 10,
                flexDirection: 'row',
                marginHorizontal: 15,
              }}>
              <View style={{marginTop: 5}}>{/* <Images.Oval /> */}</View>
              <Text
                style={{
                  marginHorizontal: 15,
                  color: Colors.GREY,
                  fontFamily: Fonts.Medium,
                  fontSize: 12,
                }}>
                {t('walletPrivateKey.warningOffline')}
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </>
  );
};

export default ShowWalletPrivateKey;
