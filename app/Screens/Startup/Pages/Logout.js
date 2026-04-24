import React, {useContext, useEffect, useRef} from 'react';
import {SafeAreaView, StyleSheet, ActivityIndicator} from 'react-native';
import themeContext from '../../../Global/Theme/themeContext';
import {Images} from '../../../assets/Images/Images';
import {useDispatch} from 'react-redux';
import EncryptedStorage from 'react-native-encrypted-storage';
import {sleep} from '../../../Global/Helper/Sleep';
import {logoutRedux} from '../../../Redux/Actions/walletDetailsAction';

const Logout = props => {
  const dispatch = useDispatch();
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);

  useEffect(() => {
    clearStorage();
  }, []);

  const clearStorage = async () => {
    dispatch(logoutRedux());
    await EncryptedStorage.clear();
    await sleep(1000);

    props.navigation.navigate('Splash');
  };

  return (
    <SafeAreaView style={style.container}>
      <ActivityIndicator
        animating={true}
        color={theme.background}
        size="large"
      />
    </SafeAreaView>
  );
};
export default Logout;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
