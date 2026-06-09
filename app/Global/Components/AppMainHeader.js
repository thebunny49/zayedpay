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
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Fonts} from '../../assets/Fonts/Fonts';
import themeContext from '../Theme/themeContext';
import {setHeaderImage} from '../../assets/Images/HeaderImages';
import isEmpty from '../Helper/isEmpty';
import {Colors} from '../Theme/Colors';
import {useDirection} from '../../localization/DirectionProvider';

const AppMainHeader = props => {
  const {rowDirection, writingDirection, isRtl} = useDirection();
  const flipBackIcon =
    isRtl &&
    !isEmpty(props.leftImage) &&
    ['backMain', 'back', 'Staticback', 'Transferback'].includes(props.leftImage);
  //theme config
  const theme = useContext(themeContext);
  const Background = !isEmpty(props?.backColor) ? props?.backColor : theme;
  const appBarStyle = styles(Background);
  const [delay, pressDelay] = useState(false);
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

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

  const renderBack = () => {
    if (isEmpty(props.leftImage)) {
      return null;
    }
    return (
      <Pressable
        onPress={() => navToPages(props.leftImage)}
        disabled={delay}
        hitSlop={8}
        style={appBarStyle.iconPress}>
        <View style={flipBackIcon ? {transform: [{scaleX: -1}]} : undefined}>
          {displayImages(props.leftImage)}
        </View>
      </Pressable>
    );
  };

  const renderRightActions = () => (
    <View style={[appBarStyle.actionsCluster, {flexDirection: rowDirection}]}>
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
  );

  // Global safe-area is already handled in Routes, so avoid double top spacing here.
  // Keep inset support as opt-in only for exceptional screens via safeTop={true}.
  const shouldUseSafeTopInset = props.embedded ? false : props.safeTop === true;
  const safeTopMargin = shouldUseSafeTopInset
    ? Math.max(6, Number(insets?.top || 0) + 4)
    : 6;
  const headerMargins = props.embedded
    ? {marginHorizontal: 0, marginTop: 0}
    : {marginHorizontal: 10, marginTop: safeTopMargin};

  return (
    <Surface style={[appBarStyle.headerStyle, headerMargins]}>
      <View style={appBarStyle.container}>
        <View style={appBarStyle.titleOverlay} pointerEvents="none">
          <Text
            style={[appBarStyle.largeFont, {writingDirection}]}
            numberOfLines={1}>
            {props.name}
          </Text>
        </View>

        <View style={[appBarStyle.sideSlot, appBarStyle.sideSlotStart]}>
          {!isRtl ? renderBack() : renderRightActions()}
        </View>

        <View style={[appBarStyle.sideSlot, appBarStyle.sideSlotEnd]}>
          {!isRtl ? renderRightActions() : renderBack()}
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
      direction: 'ltr',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'relative',
    },
    titleOverlay: {
      ...StyleSheet.absoluteFillObject,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 80,
    },
    largeFont: {
      color: '#0B63D0',
      fontFamily: Fonts.semiBold,
      fontSize: 16,
      width: '100%',
      textAlign: 'center',
    },
    sideSlot: {
      width: 72,
      minHeight: 44,
      justifyContent: 'center',
      zIndex: 1,
    },
    sideSlotStart: {
      alignItems: 'flex-start',
    },
    sideSlotEnd: {
      alignItems: 'flex-end',
    },
    actionsCluster: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      flex: 1,
    },
    iconPress: {
      minWidth: 28,
      minHeight: 28,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
