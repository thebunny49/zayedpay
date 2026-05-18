'use strict';
import React, {memo, useContext, useRef, useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Pressable,
  Animated,
  FlatList,
  Easing,
} from 'react-native';
import themeContext from '../Theme/themeContext';

import isEmpty from '../Helper/isEmpty';
import ReactNativeBiometrics, {
  ReactNativeBiometricsLegacy,
} from 'react-native-biometrics';
import {Colors} from '../Theme/Colors';
import Icon, {AppIcons} from '../../Global/Components/AppIcons';
import {Fonts} from '../../assets/Fonts/Fonts';
import {useFocusEffect} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';

const screenHeight = Dimensions.get('window').height;
let dotValues = [0, 1, 2, 3, 4, 5];

const AppPasscode = props => {
  const {setPin, pin, correctPin, disabled, navigation, fingerStatus} = props;
  const {t} = useTranslation();
  const theme = useContext(themeContext);
  const styles = style(theme);
  const [dotborderColor, setColor] = useState(theme.primary);
  const shakeAnimation = useRef(new Animated.Value(0)).current;

  const startShakeAnimation = () => {
    Animated.sequence([
      Animated.timing(shakeAnimation, {
        toValue: 10,
        duration: 100,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: -10,
        duration: 100,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 10,
        duration: 100,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 0,
        duration: 100,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const interpolatedShakeAnimation = shakeAnimation.interpolate({
    inputRange: [-10, 10],
    outputRange: ['-10deg', '10deg'],
  });

  const animatedStyle = {
    alignItems: 'center',
    marginTop: 10,
    transform: [{rotate: interpolatedShakeAnimation}],
  };

  useEffect(() => {
    if (!isEmpty(correctPin)) {
      if (pin?.length == 6) {
        if (correctPin != pin) {
          startShakeAnimation();
          setColor(Colors.RED);
          setTimeout(() => {
            setColor(theme.text);
            setPin('');
          }, 1000);
        } else {
          setColor(Colors.GREEN);
          setTimeout(() => {
            setColor(theme.text);
            setPin('');
          }, 1000);
        }
      }
    }
  }, [pin, correctPin]);

  useFocusEffect(
    React.useCallback(() => {
      return () => {
        setPin('');
      };
    }, []),
  );

  const getValues = val => {
    setPin(prevState =>
      val == 'remove'
        ? pin?.slice(0, pin?.length - 1)
        : pin?.length < 6
        ? prevState + val?.toString()
        : prevState,
    );
  };

  const _renderDots = ({item, index}) => {
    return (
      <View style={styles.dotContainer}>
        <View
          style={[
            styles.dotStyle,
            {
              backgroundColor:
                pin?.length > index ? dotborderColor : 'transparent',
              borderColor: dotborderColor,
            },
          ]}
        />
      </View>
    );
  };

  const onfinger = async () => {
    await ReactNativeBiometricsLegacy.simplePrompt({
      promptMessage: t('security.enterPasscode.confirmFingerprint'),
    })
      .then(resultObject => {
        const {success} = resultObject;
        if (success) {
          const routes = navigation.getState()?.routes;
          const prevRoute = routes?.[routes.length - 2];
          if (
            !prevRoute ||
            prevRoute.name == 'Splash' ||
            prevRoute.name == 'BiometricScreen' ||
            prevRoute.name == 'EnterPasscode'
          ) {
            navigation.navigate('WalletHome');
          } else {
            navigation.navigate(prevRoute.name);
          }
        } else {
          console.log('Biometric prompt cancelled by user');
        }
      })
      .catch(e => {
        console.log('error on onfinger AppPasscode', e);
      });
  };

  return (
    <View>
      <Animated.View style={animatedStyle}>
        <FlatList data={dotValues} renderItem={_renderDots} horizontal />
      </Animated.View>

      <View
        pointerEvents={disabled ? 'none' : 'auto'}
        style={{height: screenHeight * 0.38, marginTop: 25}}>
        <View style={styles.inputContainer}>
          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('1');
            }}>
            <Text style={styles.font}>1</Text>
          </Pressable>

          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('2');
            }}>
            <Text style={styles.font}>2</Text>
          </Pressable>

          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('3');
            }}>
            <Text style={styles.font}>3</Text>
          </Pressable>
        </View>

        <View style={styles.inputContainer}>
          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('4');
            }}>
            <Text style={styles.font}>4</Text>
          </Pressable>

          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('5');
            }}>
            <Text style={styles.font}>5</Text>
          </Pressable>

          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('6');
            }}>
            <Text style={styles.font}>6</Text>
          </Pressable>
        </View>

        <View style={styles.inputContainer}>
          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('7');
            }}>
            <Text style={styles.font}>7</Text>
          </Pressable>

          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('8');
            }}>
            <Text style={styles.font}>8</Text>
          </Pressable>

          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('9');
            }}>
            <Text style={styles.font}>9</Text>
          </Pressable>
        </View>

        <View style={styles.inputContainer}>
          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            disabled={!fingerStatus}
            onPress={() => {
              onfinger();
            }}>
            <Icon
              type={AppIcons.MaterialIcons}
              name={'fingerprint'}
              size={35}
              color={fingerStatus ? theme.text : Colors.GREY}
            />
          </Pressable>

          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('0');
            }}>
            <Text style={styles.font}>0</Text>
          </Pressable>

          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            disabled={!isEmpty(pin?.length) ? false : true}
            onLongPress={() => {
              setPin('');
            }}
            onPress={() => {
              getValues('remove');
            }}>
            <Icon
              type={AppIcons.MaterialIcons}
              name={'backspace'}
              size={35}
              color={!isEmpty(pin?.length) ? theme.primary : Colors.GREY}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const style = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    inputContainer: {
      flex: 1,
      flexDirection: 'row',
    },
    rippleStyle: {
      color: Colors.GREY,
      borderless: false,
    },
    content: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.background,
    },
    dotContainer: {
      flexDirection: 'row',
      justifyContent: 'space-evenly',
      marginHorizontal: 15,
    },
    dotStyle: {
      width: 15,
      height: 15,
      borderRadius: 50,
      borderWidth: 1,
    },
    font: {
      fontSize: 18,
      fontFamily: Fonts.Bold,
      color: theme.text,
    },
    press: {
      width: '100%',
      alignItems: 'center',
    },
  });

export default memo(AppPasscode);
