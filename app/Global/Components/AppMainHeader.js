'use strict';
import React, {useState, useContext} from 'react';
import {
  Pressable,
  Text,
  View,
  StyleSheet,
  BackHandler,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Surface} from 'react-native-paper';
import {Fonts} from '../../assets/Fonts/Fonts';
import themeContext from '../Theme/themeContext';
import {setHeaderImage} from '../../assets/Images/HeaderImages';
import isEmpty from '../Helper/isEmpty';
import {Colors} from '../Theme/Colors';

const AppMainHeader = props => {
  //theme config
  const theme = useContext(themeContext);
  const Background = !isEmpty(props?.backColor) ? props?.backColor : theme;
  const appBarStyle = styles(Background);
  const [delay, pressDelay] = useState(false);
  const navigation = useNavigation();

  const navBack = () => {
    pressDelay(true);
    setTimeout(() => {
      pressDelay(false);
    }, 1500);
    navigation.goBack();
  };

  const navToPages = imageName => {
    switch (imageName) {
      case 'walletDetails':
        navigation.navigate('ShowWalletDetails');
        break;
      case 'privacyInfoBack':
        navigation.navigate('CreateWallet');
        break;
      case 'importWalletBackAfterCreate':
        navigation.navigate('CreateWallet');
        break;
      case 'importWalletBackInitial':
        navigation.navigate('Onboarding');
        break;
      case 'settings':
        navigation.navigate('SetGasFee');
        break;
      case 'back':
        navBack();
        break;
      case 'backMain':
        navBack();
        break;
      case 'Transferback':
        navigation.navigate('WalletSend');
        break;
      case 'toggle':
        navigation.navigate('TokenList');
        break;
      case 'wallet':
        navigation.navigate('WalletList');
        break;
      case 'exitApp':
        BackHandler.exitApp();
        break;
      case 'add':
        navigation.navigate('CreateWallet');
        break;
      case 'AddTokens':
        navigation.navigate('AddCustomToken');
        break;

      case 'close':
        navBack();
        break;
      case 'scan':
        navigation.navigate('AppScanner');
        break;
    }
  };

  const displayImages = image1 => {
    return image1 ? setHeaderImage(image1, theme) : <View />;
  };

  return (
    <Surface style={appBarStyle.headerStyle}>
      <View style={appBarStyle.container}>
        <View style={appBarStyle.leftSlot}>
          {!isEmpty(props.leftImage) && (
            <Pressable
              onPress={() => navToPages(props.leftImage)}
              disabled={delay}
              hitSlop={8}
              style={appBarStyle.iconPress}>
              {displayImages(props.leftImage)}
            </Pressable>
          )}
        </View>

        <Text style={appBarStyle.largeFont} numberOfLines={1}>
          {props.name}
        </Text>

        <View style={appBarStyle.rightSlot}>
          {!isEmpty(props.rightImage2) && (
            <Pressable
              onPress={() => navToPages(props.rightImage2)}
              disabled={delay}
              hitSlop={8}
              style={appBarStyle.iconPress}>
              {displayImages(props.rightImage2)}
            </Pressable>
          )}
          {!isEmpty(props.rightImage) && (
            <Pressable
              onPress={() => navToPages(props.rightImage)}
              disabled={delay}
              hitSlop={8}
              style={appBarStyle.iconPress}>
              {displayImages(props.rightImage)}
            </Pressable>
          )}
        </View>
      </View>
    </Surface>
  );
};

export default AppMainHeader;

const styles = theme =>
  StyleSheet.create({
    headerStyle: {
      justifyContent: 'center',
      marginHorizontal: 10,
      marginTop: 12,
      borderRadius: 14,
      backgroundColor: '#F8FAFC',
      borderWidth: 1,
      borderColor: '#E5E7EB',
      elevation: 0,
    },
    container: {
      minHeight: 52,
      borderRadius: 14,
      paddingHorizontal: 6,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    largeFont: {
      color: '#0B63D0',
      fontFamily: Fonts.semiBold,
      fontSize: 16,
      flex: 1,
      textAlign: 'center',
    },
    leftSlot: {
      width: 72,
      height: 44,
      justifyContent: 'center',
      alignItems: 'flex-start',
    },
    rightSlot: {
      width: 72,
      height: 44,
      flexDirection: 'row',
      justifyContent: 'flex-end',
      alignItems: 'center',
    },
    iconPress: {
      minWidth: 28,
      minHeight: 28,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
