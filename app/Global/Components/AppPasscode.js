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

const PasscodeKey = memo(
  ({styles, onPress, onLongPress, disabled = false, children}) => {
    const pressScale = useRef(new Animated.Value(1)).current;
    const [isPressed, setIsPressed] = useState(false);

    const onPressIn = () => {
      setIsPressed(true);
      Animated.spring(pressScale, {
        toValue: 0.92,
        speed: 25,
        bounciness: 0,
        useNativeDriver: true,
      }).start();
    };

    const onPressOut = () => {
      setIsPressed(false);
      Animated.spring(pressScale, {
        toValue: 1,
        speed: 18,
        bounciness: 5,
        useNativeDriver: true,
      }).start();
    };

    return (
      <View style={styles.content}>
        <Pressable
          disabled={disabled}
          onPress={onPress}
          onLongPress={onLongPress}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          style={styles.keyPressable}>
          <Animated.View
            style={[
              styles.keyCircle,
              isPressed && !disabled && styles.keyCirclePressed,
              disabled && styles.keyCircleDisabled,
              {transform: [{scale: pressScale}]},
            ]}>
            {children}
          </Animated.View>
        </Pressable>
      </View>
    );
  },
);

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

  const renderNumberKey = value => (
    <PasscodeKey
      key={value}
      styles={styles}
      onPress={() => {
        getValues(value);
      }}>
      <Text style={styles.font}>{value}</Text>
    </PasscodeKey>
  );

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
          {['1', '2', '3'].map(renderNumberKey)}
        </View>

        <View style={styles.inputContainer}>
          {['4', '5', '6'].map(renderNumberKey)}
        </View>

        <View style={styles.inputContainer}>
          {['7', '8', '9'].map(renderNumberKey)}
        </View>

        <View style={styles.inputContainer}>
          <PasscodeKey
            styles={styles}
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
          </PasscodeKey>

          <PasscodeKey
            styles={styles}
            onPress={() => {
              getValues('0');
            }}>
            <Text style={styles.font}>0</Text>
          </PasscodeKey>

          <PasscodeKey
            styles={styles}
            disabled={isEmpty(pin?.length)}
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
          </PasscodeKey>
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
    content: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.background,
    },
    keyPressable: {
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    keyCircle: {
      width: 74,
      height: 74,
      borderRadius: 37,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor:
        theme.theme == 'dark'
          ? 'rgba(255,255,255,0.08)'
          : 'rgba(4,89,186,0.08)',
    },
    keyCirclePressed: {
      backgroundColor:
        theme.theme == 'dark'
          ? 'rgba(255,255,255,0.18)'
          : 'rgba(4,89,186,0.18)',
    },
    keyCircleDisabled: {
      backgroundColor:
        theme.theme == 'dark'
          ? 'rgba(255,255,255,0.04)'
          : 'rgba(4,89,186,0.04)',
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
