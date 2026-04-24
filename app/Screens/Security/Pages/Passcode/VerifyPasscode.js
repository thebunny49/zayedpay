import React, {useContext, useState, useEffect} from 'react';
import {Text, View, SafeAreaView, StyleSheet, ScrollView} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import Toast from 'react-native-simple-toast';
import AppPasscode from '../../../../Global/Components/AppPasscode';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import {useDispatch} from 'react-redux';
import {setPasscode} from '../../../../Redux/Actions/walletDetailsAction';

const VerifyPasscode = props => {
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);
  const dispatch = useDispatch();

  //for pinview component
  const [enteredPin, setEnteredPin] = useState('');
  const prevPin = props?.route?.params?.passcode;
  const prevPage = props?.route?.params?.prevPage;

  const routes = props.navigation.getState()?.routes;

  const prevRoute = routes[routes.length - 3];
  console.log(prevRoute, 'prevRoute+++');
  useEffect(() => {
    if (enteredPin.length == 6) {
      if (enteredPin != prevPin) {
        setEnteredPin('');
        Toast.show('Confirm passcode does not match!');
      } else {
        saveUserPasscode();
      }
    }
  }, [enteredPin]);

  //local db to save passcode
  const saveUserPasscode = () => {
    dispatch(setPasscode(enteredPin));
    if (prevRoute?.name == 'Onboarding2') {
      props.navigation.navigate(prevPage);
    } else if (prevRoute?.name == 'Onboarding') {
      props.navigation.navigate(prevPage);
    } else {
      Toast.show('Passcode Enabled Successfully!');
      props.navigation.navigate('SecurityHome');
    }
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
            Confirm PIN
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
            correctPin={prevPin}
            fingerStatus={false}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
export default VerifyPasscode;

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
