import React, {useContext, useState} from 'react';
import {
  View,
  Dimensions,
  Text,
  Share,
  TouchableOpacity,
} from 'react-native';
import {Colors} from '../../../../Global/Theme/Colors';
import QRCode from 'react-native-qrcode-svg';
import themeContext from '../../../../Global/Theme/themeContext';
import Clipboard from '@react-native-clipboard/clipboard';
import {useSelector} from 'react-redux';
import Toast from 'react-native-simple-toast';

import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppButton from '../../../../Global/Components/AppButton';
import AppMainHeader from '../../../../Global/Components/AppMainHeader';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {useFocusEffect} from '@react-navigation/native';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import {useTranslation} from 'react-i18next';

const WalletReceive = props => {
  //theme config
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const [walletData, setWalletData] = useState('');
  const winWidth = Dimensions.get('window').width;

  const walletDetailsFromRedux = useSelector(
    state => state.walletDetailReducer.currencyList,
  );

  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );

  useFocusEffect(
    React.useCallback(() => {
      wallets();
    }, []),
  );
  const wallets = () => {
    walletList[selectedWalletIndex]?.map(item => {
      if (item?.tokenType == walletDetailsFromRedux.tokenType) {
        setWalletData(item?.walletaddress);
      }
    });
  };

  const copyAddress = () => {
    if (!isEmpty(walletDetailsFromRedux.walletaddress)) {
      Clipboard.setString(walletDetailsFromRedux.walletaddress);
    } else {
      Clipboard.setString(walletData);
    }

    Toast.show(t('walletReceive.addressCopied'));
  };

  const onShare = async () => {
    try {
      const result = await Share.share({
        message: walletDetailsFromRedux.walletaddress,
      });
      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // shared with activity type of result.activityType
        } else {
          // shared
        }
      } else if (result.action === Share.dismissedAction) {
        // dismissed
      }
    } catch (error) {
      alert(error.message);
    }
  };

  return (
      <View style={{flex: 1, backgroundColor: theme.background}}>
        <AppMainHeader
          name={t('walletReceive.title', {
            symbol: walletDetailsFromRedux?.currencySymbol || '',
            tokenType: walletDetailsFromRedux?.tokenType || '',
          })}
          leftImage={'backMain'}
        />
        <View
          style={{
            alignSelf: 'center',
            justifyContent: 'center',
            marginTop: 40,
            backgroundColor: Colors.WHITE,
           
            paddingVertical: 20,
            paddingHorizontal: 20,
            marginHorizontal: 40,
            borderRadius: 10,
          }}>
          <View
            style={{
              alignSelf: 'center',
            }}>
            <QRCode
              value={walletDetailsFromRedux.walletaddress}
              size={winWidth * 0.6}
            />
          </View>
          <View
            style={{
              marginTop: 20,
              alignItems: 'center',
            }}>
            <Text
              style={{
                fontFamily: Fonts.semiBold,
                fontSize: 14,
                color: theme.primary,
                marginBottom: 10,
              }}>
              {t('walletReceive.walletAddressTitle')}
            </Text>
            <View
              style={{
                width: winWidth * 0.6,
                paddingVertical: 10,
                paddingHorizontal: 16,
                borderRadius: 30,
                backgroundColor: Colors.WHITE,
                borderWidth: 1,
                borderColor: Colors.LIGHT_GREY,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <Text
                numberOfLines={1}
                ellipsizeMode="middle"
                style={{
                  textAlign: 'center',
                  color: Colors.BLACK,
                  fontFamily: Fonts.semiBold,
                  fontSize: 12,
                }}>
                {!isEmpty(walletDetailsFromRedux.walletaddress)
                  ? walletDetailsFromRedux.walletaddress
                  : ''}
              </Text>
            </View>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: 16,
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderRadius: 12,
              backgroundColor: '#FFF7E6',
            }}>
            <View
              style={{
                width: 20,
                height: 20,
                borderRadius: 10,
                backgroundColor: '#FFC107',
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: 8,
              }}>
              <Text
                style={{
                  color: Colors.WHITE,
                  fontFamily: Fonts.Bold,
                  fontSize: 12,
                }}>
                !
              </Text>
            </View>
            <Text
              style={{
                flex: 1,
                fontFamily: Fonts.Medium,
                fontSize: 11,
                color: Colors.BLACK,
              }}>
              {t('walletReceive.sendOnlyWarning', {
                symbol: walletDetailsFromRedux.currencySymbol || '',
              })}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: 18,
            }}>
            <AppButton
              style={{flex: 1, marginRight: 10}}
              width={'100%'}
              borderRadius={25}
              height={44}
              marginTop={0}
              alignSelf={'center'}
              elevation={5}
              fontSize={13}
              backgroundColor={theme.primary}
              fontColor={Colors.WHITE}
              fontFamily={Fonts.Bold}
              value={t('walletReceive.copyAddress')}
              onPress={() => copyAddress()}
            />
            <TouchableOpacity
              onPress={() => onShare()}
              activeOpacity={0.8}
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                borderWidth: 1,
                borderColor: Colors.LIGHT_GREY,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <Icon
                type={AppIcons.Entypo}
                name={'share'}
                size={22}
                color={theme.primary}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
};
export default WalletReceive;
