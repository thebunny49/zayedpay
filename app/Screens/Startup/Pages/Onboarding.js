import React, {useContext, useState, useEffect} from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StatusBar,
  StyleSheet,
  TouchableWithoutFeedback,
  Image,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useFocusEffect} from '@react-navigation/native';
import themeContext from '../../../Global/Theme/themeContext';
import AppButton from '../../../Global/Components/AppButton';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {useSelector} from 'react-redux';
import {Images} from '../../../assets/Images/Images';
import {Colors} from '../../../Global/Theme/Colors';
import {AppIcons} from '../../../Global/Components/AppIcons';
import {windowHeight, windowWidth} from '../../../Global/Helper/HelperJSFunc';
import LinearGradient from 'react-native-linear-gradient';

const Onboarding = ({}) => {
  //theme config
  const theme = useContext(themeContext);
  const navigation = useNavigation();
  const [passwordLength, setPassword] = React.useState(0);
  const passcodeStatus = useSelector(state => state.passcodeReducer.passcode);
  const style = styles(theme);

  useFocusEffect(
    React?.useCallback(() => {
      getPasscodeStatus();
    }, []),
  );

  //get passcode status
  const getPasscodeStatus = () => {
    if (passcodeStatus.length != 0) {
      setPassword(1);
    } else {
      setPassword(0);
    }
  };

  return (
    <SafeAreaView style={style.container}>
      <StatusBar
        barStyle={theme?.theme == 'light' ? 'dark-content' : 'light-content'}
        backgroundColor={theme.background}
      />
      <LinearGradient
        useAngle
        angle={122}
        angleCenter={{x: 0.5, y: 0.5}}
        locations={[0.0451, 0.2721, 0.5001, 0.942]}
        colors={[
          'rgba(1, 51, 160, 0.30)',
          'rgba(4, 89, 186, 0.30)',
          'rgba(7, 116, 204, 0.30)',
          'rgba(91, 196, 235, 0.30)',
        ]}
        style={style.background}>
        <View style={style.contentWrap}>
          <View style={style.titleWrap}>
            <Image
              source={Images.currentLogo}
              style={style.logo}
              resizeMode="contain"
            />
            <Text style={style.title}>
              Welcome to Zayedpay Wallet
            </Text>
          </View>
          <View style={style.infoWrap}>
            <Text style={style.description}>
              Zayedpay Wallet is a secure and easy-to-use wallet for managing
              your crypto assets.
            </Text>
            <View style={style.actionsWrap}>
              <AppButton
                borderRadius={25}
                marginBottom={5}
                marginTop={10}
                alignSelf={'center'}
                elevation={5}
                fontSize={14}
                width={windowWidth * 0.24}
                fontColor={Colors?.WHITE}
                fontFamily={Fonts.Medium}
                height={45}
                marginStartText={20}
                righticon={true}
                icontype={AppIcons.EvilIcons}
                icon={'chevron-right'}
                iconcolor={Colors?.WHITE}
                isize={35}
                rightposition={5}
                value={'Next'}
                onPress={() => {
                  navigation.navigate('Onboarding2');
                }}
              />
              <TouchableWithoutFeedback
                onPress={() => {
                  if (passwordLength == 0) {
                    navigation.navigate('SetPasscode', {
                      page: 'ImportWallet',
                    });
                  } else {
                    navigation.navigate('ImportWallet');
                  }
                }}>
                <Text
                  style={style.skipText}>
                  Skip
                </Text>
              </TouchableWithoutFeedback>
            </View>
          </View>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
};

export default Onboarding;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    background: {
      height: windowHeight,
      width: windowWidth,
    },
    contentWrap: {
      height: windowHeight * 0.87,
      width: '100%',
      justifyContent: 'flex-end',
      paddingHorizontal: 20,
      paddingBottom: 24,
    },
    titleWrap: {
      justifyContent: 'center',
      alignItems: 'center',
      alignSelf: 'center',
      width: '72%',
    },
    logo: {
      width: 76,
      height: 76,
      marginBottom: 12,
    },
    title: {
      fontFamily: Fonts.Medium,
      color: theme.text,
      fontSize: 30,
      textAlign: 'center',
      lineHeight: 38,
    },
    infoWrap: {
      backgroundColor: 'transparent',
      marginTop: 14,
    },
    description: {
      fontFamily: Fonts.Regular,
      color: theme.text,
      fontSize: 16,
      textAlign: 'center',
      marginHorizontal: 18,
      marginTop: 12,
      lineHeight: 23,
    },
    actionsWrap: {
      alignSelf: 'center',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 24,
    },
    skipText: {
      marginTop: 10,
      fontFamily: Fonts.semiBold,
      fontSize: 14,
      textAlign: 'center',
      color: theme.primary,
    },
  });
