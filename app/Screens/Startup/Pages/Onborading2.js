import React, {useContext} from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StatusBar,
  StyleSheet,
  TouchableWithoutFeedback,
  BackHandler,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useFocusEffect} from '@react-navigation/native';
import themeContext from '../../../Global/Theme/themeContext';
import AppButton from '../../../Global/Components/AppButton';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {useSelector} from 'react-redux';
import {Colors} from '../../../Global/Theme/Colors';
import {windowHeight, windowWidth} from '../../../Global/Helper/HelperJSFunc';
import LinearGradient from 'react-native-linear-gradient';

const Onboarding2 = ({}) => {
  //theme config
  const theme = useContext(themeContext);
  const navigation = useNavigation();
  const [passwordLength, setPassword] = React.useState(0);
  const passcodeStatus = useSelector(state => state.passcodeReducer.passcode);
  const style = styles(theme);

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
            <Text style={style.title}>{'Private and\nSecure Wallet'}</Text>
          </View>
          <View style={style.infoWrap}>
            <Text style={style.description}>
              {
                'We keep your private keys encrypted and give safe and secure crypto asset management.'
              }
            </Text>

            <View style={style.actionsWrap}>
              <AppButton
                borderRadius={25}
                marginBottom={5}
                marginTop={10}
                alignSelf={'center'}
                elevation={5}
                fontSize={14}
                width={windowWidth * 0.62}
                fontColor={Colors?.WHITE}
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
                  style={style.importText}>
                  I already have wallet
                </Text>
              </TouchableWithoutFeedback>
            </View>
          </View>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
};

export default Onboarding2;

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
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      fontFamily: Fonts.Medium,
      color: theme.text,
      fontSize: 30,
      textAlign: 'center',
      lineHeight: 38,
    },
    infoWrap: {
      marginTop: 14,
      backgroundColor: 'transparent',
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
      marginTop: 24,
    },
    importText: {
      marginTop: 10,
      fontFamily: Fonts.semiBold,
      fontSize: 14,
      textAlign: 'center',
      color: theme.text,
    },
  });
