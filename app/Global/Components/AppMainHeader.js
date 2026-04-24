'use strict';
import React, {useState, useContext} from 'react';
import {
  Pressable,
  Text,
  View,
  StyleSheet,
  BackHandler,
  ImageBackground,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Surface} from 'react-native-paper';
import {Fonts} from '../../assets/Fonts/Fonts';
import themeContext from '../Theme/themeContext';
import {setHeaderImage} from '../../assets/Images/HeaderImages';
import isEmpty from '../Helper/isEmpty';
import {Images} from '../../assets/Images/Images';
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
      <ImageBackground
        source={Images.MainHeader}
        style={appBarStyle.ImageBackground}>
        <View style={appBarStyle.leftImgView}>
          <Pressable
            onPress={() => navToPages(props.leftImage)}
            style={{}}
            disabled={delay}>
            {displayImages(props.leftImage)}
          </Pressable>
          <Text style={appBarStyle.largeFont}>{props.name}</Text>
          <View style={appBarStyle.rightImgView}>
            <Pressable
              onPress={() => navToPages(props.rightImage2)}
              style={{right: 20}}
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
      </ImageBackground>
    </Surface>
  );
};

export default AppMainHeader;

const styles = theme =>
  StyleSheet.create({
    headerStyle: {
      justifyContent: 'center',
      marginHorizontal: 15,
      marginTop: 20,
      borderRadius: 10,
    },
    ImageBackground: {
      height: 50,
      borderRadius: 10,
      overflow: 'hidden',
      resizeMode: 'contain',
      justifyContent: 'center',
      alignItems: 'center',
      alignSelf: 'center',
    },
    largeFont: {
      color: Colors.WHITE,
      fontFamily: Fonts.Bold,
      fontSize: 16,
      flex: 1,
      textAlign: 'center',
    },
    leftImgView: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginHorizontal: 5,
      alignItems: 'center',
    },
    rightImgView: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
  });
