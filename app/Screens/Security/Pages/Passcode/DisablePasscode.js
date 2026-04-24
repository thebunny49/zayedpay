import React, {useContext, useState, useEffect, useRef} from 'react';
import {Text, View, SafeAreaView, StyleSheet, ScrollView} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import {useFocusEffect} from '@react-navigation/native';
import Toast from 'react-native-simple-toast';
import AppPasscode from '../../../../Global/Components/AppPasscode';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import {useDispatch, useSelector} from 'react-redux';
import {setPasscode} from '../../../../Redux/Actions/walletDetailsAction';

const DisablePasscode = props => {
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);
  const dispatch = useDispatch();
  const [enteredPin, setEnteredPin] = useState('');
  const [yourPasscode, setYourPasscode] = useState('');
  const passcodeStatus = useSelector(state => state.passcodeReducer.passcode);

  useFocusEffect(
    React.useCallback(() => {
      getPasscodeStatus();
      return () => {};
    }, [passcodeStatus]),
  );

  useEffect(() => {
    if (enteredPin.length == 6) {
      if (yourPasscode != enteredPin) {
        setEnteredPin('');
        Toast.show('Enter correct old passcode!');
      } else if (yourPasscode == enteredPin) {
        deletePasscode();
      }
    }
  }, [enteredPin]);

  //local db to delete passcode
  const deletePasscode = () => {
    dispatch(setPasscode(''));
    console.log('delete passcode called');
    Toast.show('Passcode Disabled Successfully!');
    props.navigation.navigate('SecurityHome');
  };

  //get passcode status
  const getPasscodeStatus = () => {
    setYourPasscode(passcodeStatus);
  };

  return (
    <SafeAreaView style={style.container}>
      <ScrollView>
        <View style={{marginTop: 30, alignItems: 'center'}}>
          <Icon
            type={AppIcons.MaterialCommunityIcons}
            name={'lock-open-check'}
            color={Colors.PRIMARY}
            size={160}
          />
          <Text
            style={{
              marginTop: 10,
              color: theme.text,
              fontFamily: Fonts.Bold,
              fontSize: 20,
            }}>
            Enter old PIN for disable
          </Text>
          <View
            style={{
              marginHorizontal: 20,
              flexDirection: 'row',
              marginTop: 10,
              backgroundColor: theme.cardBackground,
              alignItems: 'center',
              padding: 5,
            }}>
            <Text
              style={{
                fontFamily: Fonts.semiBold,
                fontSize: 14,
                marginHorizontal: 20,
                color: Colors.GREY,
                textAlign: 'center',
              }}>
              Provides the extra security when using the app
            </Text>
          </View>
        </View>

        <View style={{marginTop: 20}}>
          <AppPasscode
            setPin={setEnteredPin}
            pin={enteredPin}
            correctPin={yourPasscode}
            fingerStatus={false}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
export default DisablePasscode;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    seperatorLine: {
      height: 1,
      backgroundColor: Colors.GREY,
    },
    passcodeTxt: {
      alignSelf: 'center',
      marginTop: '30%',
      color: theme.text,
      fontSize: 20,
      fontFamily: Fonts.Bold,
    },
    passCodeBtn: {
      width: 62,
      height: 62,
      justifyContent: 'center',
      backgroundColor: theme.background,
      marginEnd: 4,
      marginBottom: 8,
      marginTop: 20,
      color: theme.text,
      borderRadius: 100,
    },
  });
