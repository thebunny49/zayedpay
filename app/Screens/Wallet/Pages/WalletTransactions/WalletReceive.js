import React, {useContext, useState} from 'react';
import {View, SafeAreaView, Dimensions, Text, Share} from 'react-native';
import {Colors} from '../../../../Global/Theme/Colors';
import QRCode from 'react-native-qrcode-svg';
import themeContext from '../../../../Global/Theme/themeContext';
import Clipboard from '@react-native-clipboard/clipboard';
import {useSelector} from 'react-redux';
import Toast from 'react-native-simple-toast';

import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppButton from '../../../../Global/Components/AppButton';
import AppHeader from '../../../../Global/Components/AppHeader';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {useFocusEffect} from '@react-navigation/native';

const WalletReceive = props => {
  //theme config
  const theme = useContext(themeContext);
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

    Toast.show('Address Copied!!');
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
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.cardBackground,
      }}>
      <AppHeader
        name={`Receive ${walletDetailsFromRedux?.currencySymbol} (${walletDetailsFromRedux?.tokenType})`}
        leftImage={'back'}
      />
      <View
        style={{
          alignSelf: 'center',
          justifyContent: 'center',
          marginTop: 40,
          backgroundColor: Colors.WHITE,
          elevation: 10,
          shadowColor: Colors.GREY,
          shadowOffset: {width: 0, height: 2},
          paddingVertical: 20,
          paddingHorizontal: 20,
          marginHorizontal: 40,
          borderRadius: 10,
        }}>
        <View style={{alignSelf: 'center'}}>
          <QRCode
            value={walletDetailsFromRedux.walletaddress}
            size={winWidth * 0.6}
          />
        </View>

        <View
          style={{
            width: winWidth * 0.6,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: Colors.WHITE,
            padding: 5,
            marginTop: 15,
          }}>
          <Text
            style={{
              textAlign: 'center',
              color: Colors.BLACK,
              fontFamily: Fonts.semiBold,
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
          alignSelf: 'center',
          marginTop: 20,
        }}>
        <AppButton
          style={{flex: 0.35, marginHorizontal: 5}}
          width={'90%'}
          borderRadius={25}
          height={40}
          marginTop={10}
          alignSelf={'center'}
          elevation={5}
          fontSize={12}
          backgroundColor={theme.primary}
          fontColor={Colors.WHITE}
          fontFamily={Fonts.Bold}
          value={'COPY'}
          onPress={() => copyAddress()}
        />
        <AppButton
          style={{flex: 0.35, marginHorizontal: 5}}
          width={'90%'}
          borderRadius={25}
          height={40}
          marginTop={10}
          alignSelf={'center'}
          elevation={5}
          fontSize={12}
          backgroundColor={theme.primary}
          fontColor={Colors.WHITE}
          fontFamily={Fonts.Bold}
          value={'SHARE'}
          onPress={() => onShare()}
        />
      </View>
      <Text
        style={{
          fontFamily: Fonts.Medium,
          fontSize: 12,
          color: Colors.GREY,
          textAlign: 'center',
          marginHorizontal: 30,
          marginTop: 30,
        }}>
        Send only {walletDetailsFromRedux.currencySymbol} to this address
        sending any other coins may result in permanent loss
      </Text>
    </SafeAreaView>
  );
};
export default WalletReceive;
