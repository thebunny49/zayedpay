import React, {useContext, useEffect, useMemo} from 'react';
import {
  SafeAreaView,
  StyleSheet,
  BackHandler,
  Pressable,
  View,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {useFocusEffect} from '@react-navigation/native';
import ReactNativeBiometrics, {
  ReactNativeBiometricsLegacy,
} from 'react-native-biometrics';
import {Colors} from '../../../../Global/Theme/Colors';
import {sleep} from '../../../../Global/Helper/Sleep';
import {useSelector} from 'react-redux';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import Toast from 'react-native-simple-toast';

const BiometricScreen = props => {
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);

  const biometricStatus = useSelector(
    state => state.biometricReducer.biometricStatus,
  );
  const passcodeStatus = useSelector(state => state.passcodeReducer.passcode);

  useFocusEffect(
    React.useCallback(() => {
      pressHandler();
      const onBackPress = () => {
        BackHandler.exitApp();
        return true;
      };

      // Add Event Listener for hardwareBackPress
      BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => {
        // Once the Screen gets blur Remove Event Listener
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, [passcodeStatus]),
  );

  const pressHandler = async () => {
    if (passcodeStatus.length == 6) {
      props.navigation.navigate('EnterPasscode');
      await sleep(1000);
      await onfinger();
    } else {
      await sleep(1000);
      await ReactNativeBiometricsLegacy.simplePrompt({
        promptMessage: 'Confirm fingerprint',
      })
        .then(resultObject => {
          const {success} = resultObject;
          if (success) {
            console.log('successful biometrics provided');
            home();
          } else {
            console.log('user cancelled biometric prompt');
            BackHandler.exitApp();
          }
        })
        .catch(() => {
          console.log('biometrics failed');
          Toast.showWithGravity(
            'Try again after few seconds later',
            Toast.LONG,
            Toast.CENTER,
          );
        });
    }
  };

  const onfinger = async () => {
    await ReactNativeBiometricsLegacy.simplePrompt({
      promptMessage: 'Confirm fingerprint',
    })
      .then(resultObject => {
        const {success} = resultObject;

        if (success) {
          console.log('successful biometrics provided');

          home();
        } else {
          console.log('user cancelled biometric prompt');
          // BackHandler.exitApp();
        }
      })
      .catch(() => {
        //console.log("biometrics failed");
        Toast.showWithGravity(
          'Try again after few seconds later',
          Toast.LONG,
          Toast.CENTER,
        );
      });
  };

  const home = () => {
    const routes = props.navigation.getState()?.routes;
    const prevRoute = routes?.[routes.length - 2];

    if (
      !prevRoute ||
      prevRoute.name == 'Splash' ||
      prevRoute.name == 'BiometricScreen' ||
      prevRoute.name == 'EnterPasscode'
    ) {
      props.navigation.navigate('WalletHome');
    } else {
      props.navigation.navigate(prevRoute.name);
    }
  };

  return (
    <SafeAreaView style={style.container}>
      <View style={{flex: 1, position: 'absolute', bottom: 25, right: 30}}>
        <Pressable
          android_ripple={style.rippleStyle}
          style={style.content}
          disabled={!biometricStatus}
          onPress={() => {
            onfinger();
          }}>
          <Icon
            type={AppIcons.MaterialIcons}
            name={'fingerprint'}
            size={35}
            color={biometricStatus ? theme.text : Colors.GREY}
          />
        </Pressable>
      </View>
    </SafeAreaView>
  );
};
export default BiometricScreen;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    seperatorLine: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      backgroundColor: Colors.GREY,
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
  });
