import React, {useContext, useEffect, useRef} from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StatusBar,
  StyleSheet,
  TouchableWithoutFeedback,
  BackHandler,
  Image,
  Animated,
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
import {Images} from '../../../assets/Images/Images';
import {useTranslation} from 'react-i18next';
import LanguageSwitcher from '../../../localization/LanguageSwitcher';

const Onboarding2 = ({}) => {
  //theme config
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const navigation = useNavigation();
  const [passwordLength, setPassword] = React.useState(0);
  const passcodeStatus = useSelector(state => state.passcodeReducer.passcode);
  const style = styles(theme);
  const imageFloatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loopAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(imageFloatAnim, {
          toValue: 1,
          duration: 2200,
          useNativeDriver: true,
        }),
        Animated.timing(imageFloatAnim, {
          toValue: 0,
          duration: 2200,
          useNativeDriver: true,
        }),
      ]),
    );
    loopAnim.start();

    return () => {
      loopAnim.stop();
    };
  }, [imageFloatAnim]);

  const imageTranslateY = imageFloatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });
  const imageScale = imageFloatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.018],
  });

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
        barStyle={'dark-content'}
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
          {/* <View style={style.brandWrap}>
            <LanguageSwitcher compact />
          </View> */}

          <View style={style.heroCard}>
            <Animated.Image
              source={Images.onboarding2new}
              style={[
                style.heroImage,
                {
                  transform: [{translateY: imageTranslateY}, {scale: imageScale}],
                },
              ]}
              resizeMode="contain"
            />
               <View style={style.titleWrap}>
              <Text style={style.title}>{t('onboarding.title')}</Text>
              <Text style={style.description}>{t('onboarding.description')}</Text>
            </View>
          </View>

       

          <View style={style.actionsWrap}>
            <AppButton
              borderRadius={14}
              marginBottom={0}
              marginTop={10}
              alignSelf={'center'}
              elevation={5}
              fontSize={18}
              width={windowWidth * 0.88}
              fontColor={Colors?.WHITE}
              fontFamily={Fonts.semiBold}
              height={55}
              value={t('onboarding.createWallet')}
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
              <Text style={style.importText}>{t('onboarding.alreadyHaveWallet')}</Text>
            </TouchableWithoutFeedback>

          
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
      height: windowHeight * 0.92,
      width: '100%',
      justifyContent: 'space-between',
      paddingHorizontal: 18,
      paddingTop: 8,
      paddingBottom: 22,
    },
    brandWrap: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'flex-end',
      marginTop: 6,
    },
    brandIconWrap: {
      width: 28,
      height: 28,
      borderRadius: 8,
      backgroundColor: Colors.WHITE,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 8,
    },
    brandIcon: {
      width: 16,
      height: 16,
    },
    brandText: {
      fontFamily: Fonts.semiBold,
      color: Colors.PRIMARY,
      fontSize: 12,
    },
    heroCard: {
      marginTop: 8,
      width: '100%',
      borderRadius: 24,
     
     
      paddingVertical: 16,
      paddingHorizontal: 14,
      alignItems: 'center',
      justifyContent: 'center',
     
    },
    heroImage: {
      width: '100%',
      height: windowHeight * 0.32,
    },
    titleWrap: {
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 10,
    },
    title: {
      fontFamily: Fonts.Bold,
      color: theme.text,
      fontSize: 28,
      textAlign: 'center',
      lineHeight: 34,
    },
    description: {
      fontFamily: Fonts.Medium,
      color: Colors.GREY,
      fontSize: 14,
      textAlign: 'center',
      marginHorizontal: 14,
      marginTop: 8,
      lineHeight: 22,
    },
    actionsWrap: {
      alignSelf: 'center',
      justifyContent: 'center',
      width: '100%',
      marginTop: 8,
    },
    importText: {
      marginTop: 12,
      fontFamily: Fonts.semiBold,
      fontSize: 13,
      textAlign: 'center',
      color: Colors.PRIMARY,
      paddingVertical:10
    },
    paginationWrap: {
      marginTop: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    paginationActive: {
      width: 16,
      height: 5,
      borderRadius: 4,
      backgroundColor: Colors.PRIMARY,
      marginHorizontal: 3,
    },
    paginationDot: {
      width: 5,
      height: 5,
      borderRadius: 3,
      backgroundColor: 'rgba(4,89,186,0.35)',
      marginHorizontal: 3,
    },
  });
