import React, {useContext} from 'react';
import { Text, TouchableOpacity, View, Share} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppMainHeader from '../../../../Global/Components/AppMainHeader';
import AppButton from '../../../../Global/Components/AppButton';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import Toast from 'react-native-simple-toast';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {useNavigation, useRoute} from '@react-navigation/native';
import {Linking} from 'react-native';
import {useTranslation} from 'react-i18next';

const shortAddress = value => {
  if (isEmpty(value)) {
    return '--';
  }
  const text = `${value}`;
  if (text.length <= 14) {
    return text;
  }
  return `${text.slice(0, 6)}...${text.slice(-6)}`;
};

const TransactionStatus = () => {
  const theme = useContext(themeContext);
  const navigation = useNavigation();
  const route = useRoute();
  const {t} = useTranslation();

  const {
    hash = '',
    explorerURL = '',
    amount = '',
    currencySymbol = '',
    tokenType = '',
    toAddress = '',
    network = '',
    feeAmount = '',
  } = route?.params || {};

  const txUrl = !isEmpty(explorerURL) && !isEmpty(hash) ? `${explorerURL}${hash}` : '';

  const onCopyHash = () => {
    if (isEmpty(hash)) {
      return;
    }
    Clipboard.setString(hash);
    Toast.show(t('transactionStatus.hashCopied'));
  };

  const onOpenExplorer = async () => {
    if (isEmpty(txUrl)) {
      Toast.show(t('transactionStatus.explorerUnavailable'));
      return;
    }
    const canOpen = await Linking.canOpenURL(txUrl);
    if (canOpen) {
      Linking.openURL(txUrl);
    }
  };

  const onShare = async () => {
    const message = !isEmpty(txUrl)
      ? `${t('transactionStatus.sentSuccess')}\n${txUrl}`
      : `${t('transactionStatus.sentSuccess')}\n${t('transactionStatus.hashLabel')}: ${hash}`;
    await Share.share({message});
  };

  return (
      <View style={{flex: 1, backgroundColor: theme.background}}>
        <AppMainHeader name={t('transactionStatus.title')} leftImage={'backMain'} />

        <View style={{flex: 1, paddingHorizontal: 12, paddingTop: 12}}>
          <View
            style={{
              backgroundColor: Colors.WHITE,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: '#E5E7EB',
              paddingVertical: 18,
              alignItems: 'center',
            }}>
            <View
              style={{
                width: 66,
                height: 66,
                borderRadius: 33,
                backgroundColor: '#EAFBF0',
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <Icon
                type={AppIcons.AntDesign}
                name={'checkcircle'}
                size={42}
                color={Colors.GREEN}
              />
            </View>
            <Text
              style={{
                marginTop: 12,
                fontFamily: Fonts.Bold,
                fontSize: 28 / 2,
                color: '#11B95A',
              }}>
              {t('transactionStatus.sentTitle')}
            </Text>
            <Text
              style={{
                marginTop: 6,
                fontFamily: Fonts.Medium,
                fontSize: 12,
                color: Colors.GREY,
                textAlign: 'center',
                width: '80%',
              }}>
              {t('transactionStatus.sentSubtitle')}
            </Text>
          </View>

          <View
            style={{
              marginTop: 10,
              backgroundColor: Colors.WHITE,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: '#E5E7EB',
              padding: 12,
            }}>
            <Text style={{fontFamily: Fonts.Bold, fontSize: 27 / 2, color: theme.text}}>
              {amount} {currencySymbol}
            </Text>
            <Text style={{marginTop: 2, fontFamily: Fonts.Medium, fontSize: 12, color: Colors.GREY}}>
              {network || tokenType}
            </Text>
          </View>

          <View
            style={{
              marginTop: 10,
              backgroundColor: Colors.WHITE,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: '#E5E7EB',
              paddingHorizontal: 12,
              paddingVertical: 8,
            }}>
            <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9}}>
              <Text style={{fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.GREY}}>
                {t('transactionStatus.to')}
              </Text>
              <Text style={{fontFamily: Fonts.Medium, fontSize: 12, color: theme.text}}>
                {shortAddress(toAddress)}
              </Text>
            </View>
            <View style={{height: 1, backgroundColor: '#EEF2F6'}} />
            <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9}}>
              <Text style={{fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.GREY}}>
                {t('transactionStatus.network')}
              </Text>
              <Text style={{fontFamily: Fonts.Medium, fontSize: 12, color: theme.text}}>
                {network || tokenType}
              </Text>
            </View>
            <View style={{height: 1, backgroundColor: '#EEF2F6'}} />
            <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9}}>
              <Text style={{fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.GREY}}>
                {t('transactionStatus.networkFee')}
              </Text>
              <Text style={{fontFamily: Fonts.Medium, fontSize: 12, color: theme.text}}>
                {!isEmpty(feeAmount) ? feeAmount : '--'}
              </Text>
            </View>
            <View style={{height: 1, backgroundColor: '#EEF2F6'}} />
            <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9}}>
              <Text style={{fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.GREY}}>
                {t('transactionStatus.hashLabel')}
              </Text>
              <TouchableOpacity onPress={onCopyHash} style={{flexDirection: 'row', alignItems: 'center'}}>
                <Text style={{fontFamily: Fonts.Medium, fontSize: 12, color: Colors.PRIMARY}}>
                  {shortAddress(hash)}
                </Text>
                <Icon
                  type={AppIcons.MaterialIcons}
                  name={'content-copy'}
                  size={14}
                  color={Colors.PRIMARY}
                  style={{marginLeft: 4}}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={{flexDirection: 'row', marginTop: 10}}>
            <TouchableOpacity
              onPress={onOpenExplorer}
              style={{
                flex: 1,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#E5E7EB',
                backgroundColor: Colors.WHITE,
                height: 56,
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: 6,
              }}>
              <Text style={{fontFamily: Fonts.Medium, color: theme.text, fontSize: 12}}>
                {t('transactionStatus.viewOnExplorer')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onShare}
              style={{
                flex: 1,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#E5E7EB',
                backgroundColor: Colors.WHITE,
                height: 56,
                justifyContent: 'center',
                alignItems: 'center',
                marginLeft: 6,
              }}>
              <Text style={{fontFamily: Fonts.Medium, color: theme.text, fontSize: 12}}>
                {t('transactionStatus.share')}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={{marginTop: 'auto', marginBottom: 8}}>
            <AppButton
              borderRadius={10}
              height={45}
              alignSelf={'center'}
              width={'100%'}
              fontSize={14}
              fontColor={Colors.WHITE}
              backgroundColor={theme.primary}
              fontFamily={Fonts.Bold}
              value={t('transactionStatus.done')}
              onPress={() => {
                navigation.navigate('WalletHome');
              }}
            />
          </View>
        </View>
      </View>
    );
};

export default TransactionStatus;
