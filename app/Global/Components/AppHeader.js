'use strict';
import React, {useState, useContext} from 'react';
import {Pressable, Text, View, StyleSheet, BackHandler} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Surface} from 'react-native-paper';
import {Fonts} from '../../assets/Fonts/Fonts';
import themeContext from '../Theme/themeContext';
import {setHeaderImage} from '../../assets/Images/HeaderImages';
import isEmpty from '../Helper/isEmpty';
import {Colors} from '../Theme/Colors';
import {useDirection} from '../../localization/DirectionProvider';

const AppHeader = props => {
  const {rowDirection} = useDirection();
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
      case 'Staticback':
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
        navigation.navigate('CreateWallet2');
        break;
      case 'CreateBack':
        navigation.navigate('CreateWallet2');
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
      <View style={[appBarStyle.leftImgView, {flexDirection: rowDirection}]}>
        <Pressable onPress={() => navToPages(props.leftImage)} disabled={delay}>
          {displayImages(props.leftImage)}
        </Pressable>
        <Text style={appBarStyle.largeFont}>{props.name}</Text>

        <View style={[appBarStyle.rightImgView, {flexDirection: rowDirection}]}>
          <Pressable
            onPress={() => navToPages(props.rightImage2)}
            style={{marginEnd: 20}}
            disabled={delay}>
            {displayImages(props.rightImage2)}
          </Pressable>
          <Pressable
            onPress={() => navToPages(props.rightImage)}
            disabled={delay}>
            {displayImages(props.rightImage)}
          </Pressable>
        </View>
      </View>
    </Surface>
  );
};

export default AppHeader;

const styles = theme =>
  StyleSheet.create({
    headerStyle: {
      height: 55,
      // elevation: 4,
      justifyContent: 'center', 
      alignItems: 'center',
      backgroundColor: theme.background,
      borderColor: theme.background,
    },
    largeFont: {
      color: theme.text,
      fontFamily: Fonts.Bold,
      fontSize: 16,
      flex: 1,
      textAlign: 'center',
    },
    leftImgView: {
      marginHorizontal: 5,
      justifyContent: 'space-between',
    },
    rightImgView: {
      justifyContent: 'space-between',
    },
  });
