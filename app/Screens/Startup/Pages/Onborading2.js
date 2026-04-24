import React, {useContext, useState, useEffect} from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StatusBar,
  Dimensions,
  TouchableWithoutFeedback,
  BackHandler,
  ImageBackground,
  ScrollView,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useFocusEffect} from '@react-navigation/native';
import themeContext from '../../../Global/Theme/themeContext';
import AppButton from '../../../Global/Components/AppButton';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {useSelector} from 'react-redux';
import {Images} from '../../../assets/Images/Images';
import {Colors} from '../../../Global/Theme/Colors';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {windowHeight, windowWidth} from '../../../Global/Helper/HelperJSFunc';

const Onboarding2 = ({}) => {
  //theme config
  const theme = useContext(themeContext);
  const navigation = useNavigation();
  const [passwordLength, setPassword] = React.useState(0);
  const win = Dimensions.get('window');
  const ratio = win.width / 836;
  const passcodeStatus = useSelector(state => state.passcodeReducer.passcode);

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        BackHandler.exitApp();
        return true;
      };
      // Add Event Listener for hardwareBackPress
      BackHandler.addEventListener('hardwareBackPress', onBackPress);
      getPasscodeStatus();
      return () => {
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, [passcodeStatus]),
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
    <SafeAreaView style={{flex: 1, backgroundColor: theme.cardBackground}}>
      <ImageBackground
        source={Images?.Onboard_img2}
        style={{
          height: windowHeight,
        }}
        resizeMode="cover">
        <View
          style={{
            height: windowHeight * 0.87,
            width: '100%',
            justifyContent: 'flex-end',
          }}>
          <View style={{alignItems: 'center'}}>
            <Text
              style={{
                fontFamily: Fonts.Medium,
                color: Colors?.BLACK,
                fontSize: 30,
                textAlign: 'center',
              }}>
              {'Private and\nSecure Wallet'}
            </Text>
          </View>
          <View style={{backgroundColor: 'transparent'}}>
            <Text
              style={{
                fontFamily: Fonts.Regular,
                color: Colors?.BLACK, //'#6B7390',
                fontSize: 16,
                textAlign: 'center',
                marginHorizontal: 25,
                marginTop: 25,
              }}>
              {
                'We keep your private keys encrypted and giving safe and secured crypto assets management'
              }
            </Text>

            <View
              style={{
                alignSelf: 'center',
                justifyContent: 'center',
                marginTop: 25,
              }}>
              <AppButton
                borderRadius={25}
                marginBottom={5}
                marginTop={10}
                alignSelf={'center'}
                elevation={5}
                fontSize={14}
                width={windowWidth * 0.6}
                fontColor={Colors?.WHITE}
                backgroundColor={theme.primary}
                fontFamily={Fonts.Medium}
                height={45}
                value={'Create New Wallet'}
                onPress={() => {
                  if (passwordLength == 0) {
                    navigation.navigate('SetPasscode', {page: 'CopyPharse'});
                  } else {
                    navigation.navigate('CopyPharse');
                  }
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
                  style={{
                    marginTop: 10,
                    fontFamily: Fonts.semiBold,
                    fontSize: 14,
                    textAlign: 'center',
                    color: Colors?.BLACK,
                  }}>
                  I already have wallet
                </Text>
              </TouchableWithoutFeedback>
            </View>
          </View>
        </View>
        {/* </ScrollView> */}
      </ImageBackground>
    </SafeAreaView>
  );
};

export default Onboarding2;
