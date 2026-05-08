import React, {useContext, useState, useEffect} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  StyleSheet,
  BackHandler,
  StatusBar,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import {useFocusEffect} from '@react-navigation/native';
import Toast from 'react-native-simple-toast';
import AppPasscode from '../../../../Global/Components/AppPasscode';
import AppHeader from '../../../../Global/Components/AppHeader';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import {useSelector} from 'react-redux';

const EnterPasscodePhrase = props => {
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);
  const [enteredPin, setEnteredPin] = useState('');
  const [yourPasscode, setYourPasscode] = useState('');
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
        // Once the Screen gets blur Remove Event Listener
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, [passcodeStatus]),
  );

  useEffect(() => {
    if (enteredPin.length == 6) {
      if (yourPasscode != enteredPin) {
        setEnteredPin('');
        Toast.show('Passcode does not match!');
      } else if (yourPasscode == enteredPin) {
        props.navigation.navigate('ShowWalletPhrase');
      }
    }
  }, [enteredPin]);

  //get passcode status
  const getPasscodeStatus = () => {
    setYourPasscode(passcodeStatus);
  };

  return (
    <>
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: theme.primary,
        }}
      />

      <AppHeader name={'Enter Passcode'} leftImage={'exitApp'} />
      <SafeAreaView style={style.container}>
        <StatusBar
          barStyle={theme?.theme == 'light' ? 'dark-content' : 'light-content'}
          backgroundColor={theme.background}
        />
        <View style={style.contentWrap}>
          <View style={style.topContent}>
            <View style={style.iconWrap}>
              <Icon
                type={AppIcons.Ionicons}
                name={'document-text-outline'}
                color={theme.text}
                size={26}
              />
            </View>
            <Text style={style.title}>Enter Passcode</Text>
            <Text style={style.subtitle}>
              Verify your identity to view recovery phrase.
            </Text>
          </View>

          <View style={style.passcodeSection}>
            <Text style={style.progressLabel}>
              Enter 6 digits {enteredPin?.length > 0 ? `(${enteredPin.length}/6)` : ''}
            </Text>
            <Text style={style.helperText}>Keep your recovery phrase private and secure.</Text>
            <View style={style.passcodeWrap}>
              <AppPasscode
                setPin={setEnteredPin}
                pin={enteredPin}
                correctPin={yourPasscode}
                fingerStatus={false}
              />
            </View>
          </View>
        </View>
      </SafeAreaView>
    </>
  );
};
export default EnterPasscodePhrase;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    contentWrap: {
      flex: 1,
      paddingHorizontal: 24,
      paddingTop: 8,
      paddingBottom: 8,
    },
    topContent: {
      marginTop: '12%',
      alignItems: 'center',
    },
    iconWrap: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.04)',
      borderWidth: 1,
      borderColor: 'rgba(0, 0, 0, 0.06)',
    },
    title: {
      marginTop: 16,
      color: theme.text,
      fontSize: 30,
      fontFamily: Fonts.semiBold,
      letterSpacing: 0.3,
    },
    subtitle: {
      marginTop: 8,
      fontFamily: Fonts.Medium,
      fontSize: 16,
      color: Colors.GREY,
      textAlign: 'center',
      lineHeight: 23,
      maxWidth: 300,
    },
    passcodeSection: {
      flex: 1,
      marginTop: 36,
      alignItems: 'center',
    },
    progressLabel: {
      fontFamily: Fonts.semiBold,
      fontSize: 15,
      color: theme.text,
      marginBottom: 5,
    },
    helperText: {
      fontFamily: Fonts.Medium,
      fontSize: 13,
      color: Colors.GREY,
      marginBottom: 12,
    },
    passcodeWrap: {
      backgroundColor: 'transparent',
      borderRadius: 20,
      width: '100%',
      paddingTop: 2,
      paddingHorizontal: 4,
    },
  });
