import React, {useContext, useEffect, useRef} from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StatusBar,
  StyleSheet,
  TouchableWithoutFeedback,
  Image,
  Animated,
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
import LinearGradient from 'react-native-linear-gradient';

const Onboarding = ({}) => {
  //theme config
  const theme = useContext(themeContext);
  const navigation = useNavigation();
  const [passwordLength, setPassword] = React.useState(0);
  const passcodeStatus = useSelector(state => state.passcodeReducer.passcode);
  const style = styles(theme);
  const entranceAnim = useRef(new Animated.Value(0)).current;
  const heroFloat = useRef(new Animated.Value(0)).current;
  const leftBadgeFloat = useRef(new Animated.Value(0)).current;
  const rightBadgeFloat = useRef(new Animated.Value(0)).current;
  const ctaPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(entranceAnim, {
      toValue: 1,
      duration: 700,
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(heroFloat, {
          toValue: 1,
          duration: 2800,
          useNativeDriver: true,
        }),
        Animated.timing(heroFloat, {
          toValue: 0,
          duration: 2800,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(leftBadgeFloat, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(leftBadgeFloat, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(rightBadgeFloat, {
          toValue: 1,
          duration: 2400,
          useNativeDriver: true,
        }),
        Animated.timing(rightBadgeFloat, {
          toValue: 0,
          duration: 2400,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(ctaPulse, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(ctaPulse, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [ctaPulse, entranceAnim, heroFloat, leftBadgeFloat, rightBadgeFloat]);

  const topBarTranslateY = entranceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-14, 0],
  });
  const heroTranslateY = entranceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [22, 0],
  });
  const bottomTranslateY = entranceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [24, 0],
  });
  const heroFloatTranslateY = heroFloat.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -5],
  });
  const leftBadgeTranslateY = leftBadgeFloat.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });
  const rightBadgeTranslateY = rightBadgeFloat.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 8],
  });
  const ctaScale = ctaPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.018],
  });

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
          <View style={style.heroContent}>
        <Image
              source={Images.currentLogo}
              style={style.logo}
              resizeMode="contain"
            />

<Text style={style.title}>Secure your Digital Future</Text>
            <Text style={style.description}>
              The institutional-grade gateway to the decentralized world.
            </Text>
            </View>


          <Animated.View
            style={[
              style.infoWrap,
              {
                opacity: entranceAnim,
                transform: [{translateY: bottomTranslateY}],
              },
            ]}>
           

         
            <View style={style.actionsWrap}>
              <Animated.View
                style={{
                  transform: [{scale: ctaScale}],
                }}>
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
                  // marginStartText={28}
                  // righticon={true}
                  icontype={AppIcons.EvilIcons}
                  // icon={'chevron-right'}
                  // iconcolor={Colors?.WHITE}
                  // isize={35}
                  // rightposition={8}
                  value={'Get Started'}
                  onPress={() => {
                    navigation.navigate('Onboarding2');
                  }}
                />
              </Animated.View>

              <View style={style.bottomRow}>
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
                  <Text style={style.skipText}>SKIP</Text>
                </TouchableWithoutFeedback>
               
              </View>
            </View>
          </Animated.View>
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
      height: windowHeight * 0.92,
      width: '100%',
      justifyContent: 'center',
      paddingHorizontal: 18,
      paddingBottom: 20,
      paddingTop: 8,
    },
    heroContent: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    topBar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 6,
    },
    brandWrap: {
      flexDirection: 'row',
      alignItems: 'center',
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
      fontSize: 24 / 2,
    },
    helpWrap: {
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: 'rgba(255,255,255,0.8)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroCard: {
      marginTop: 14,
      backgroundColor: 'rgba(255, 255, 255, 0.27)',
      borderRadius: 24,
      paddingVertical: 24,
      paddingHorizontal: 18,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.8)',
      position: 'relative',
    },
    logo: {
      width: 200,
      height: 200,
      // marginBottom: 10,
      resizeMode: 'contain',
    },
    floatingBadgeLeft: {
      position: 'absolute',
      left: 14,
      bottom: -12,
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: 'rgba(255,255,255,0.95)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    floatingBadgeRight: {
      position: 'absolute',
      right: 14,
      top: -12,
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: 'rgba(255,255,255,0.95)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroTitle: {
      fontFamily: Fonts.semiBold,
      color: theme.text,
      fontSize: 24,
      textAlign: 'center',
      lineHeight: 32,
    },
    heroSubtitle: {
      fontFamily: Fonts.Regular,
      color: Colors.GREY,
      fontSize: 12,
      textAlign: 'center',
      marginTop: 8,
      lineHeight: 18,
      paddingHorizontal: 6,
    },
    title: {
      fontFamily: Fonts.Bold,
      color: theme.text,
      fontSize: 46 / 2,
      textAlign: 'center',
      lineHeight: 34,
    },
    infoWrap: {
      backgroundColor: 'transparent',
      alignItems: 'center',
    },
    description: {
      fontFamily: Fonts.Medium,
      color: Colors.GREY,
      fontSize: 13,
      textAlign: 'center',
      marginHorizontal: 14,
      marginTop: 8,
      lineHeight: 20,
    },
    featureRow: {
      marginTop: 14,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    featureCard: {
      width: '48%',
      backgroundColor: 'rgba(255,255,255,0.25)',
      borderRadius: 14,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.5)',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 8,
    },
    featureIcon: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: 'rgba(255,255,255,0.85)',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
    },
    featureTitle: {
      fontFamily: Fonts.semiBold,
      color: theme.text,
      fontSize: 12,
      textAlign: 'center',
    },
    featureSubTitle: {
      fontFamily: Fonts.Medium,
      color: Colors.GREY,
      fontSize: 10,
      marginTop: 4,
      textTransform: 'uppercase',
    },
    actionsWrap: {
      alignSelf: 'center',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 18,
    },
    bottomRow: {
      marginTop: 14,
      width: windowWidth * 0.88,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    skipText: {
      fontFamily: Fonts.semiBold,
      fontSize: 11,
      textAlign: 'center',
      color: theme.primary,
      letterSpacing: 1.1,
    },
    paginationWrap: {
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
    skipSpacer: {
      width: 30,
    },
  });
