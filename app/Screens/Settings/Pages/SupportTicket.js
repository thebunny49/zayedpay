import React, {useContext, useEffect, useState} from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import themeContext from '../../../Global/Theme/themeContext';
import {Colors} from '../../../Global/Theme/Colors';
import theme from '../../../Global/Theme/theme';
import AppHeader from '../../../Global/Components/AppHeader';
import AppInput from '../../../Global/Components/AppInput';
import AppButton from '../../../Global/Components/AppButton';
import isEmpty from '../../../Global/Helper/isEmpty';
import Toast from 'react-native-simple-toast';
import AppLoader from '../../../Global/Components/AppLoader';
import {QueryFormApi} from '../../../api/Actions';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';

const SupportTicket = () => {
  const theme = useContext(themeContext);
  const style = styles(theme);
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [query, setQuery] = useState('');
  const [loader, setLoader] = useState(false);
  const Regix = /\S+@\S+\.\S+/;

  const clearState = () => {
    setEmail('');
    setAddress('');
    setQuery('');
  };

  const QueryFormCall = async () => {
    if (isEmpty(email)) {
      Toast.showWithGravity('Enter the Email id', Toast.LONG, Toast.CENTER);
    } else if (!isEmpty(email) && !Regix.test(email)) {
      Toast.showWithGravity('Enter Valid Email id', Toast.LONG, Toast.CENTER);
    } else if (isEmpty(address)) {
      Toast.showWithGravity('Enter Wallet address', Toast.LONG, Toast.CENTER);
    } else if (isEmpty(query)) {
      Toast.showWithGravity('Enter your Queries', Toast.LONG, Toast.CENTER);
    } else {
      try {
        let params = {
          email: email,
          address: address,
          message: query,
        };
        setLoader(true);
        const {status, msg} = await QueryFormApi(params);
        setLoader(false);
        if (status) {
          if (msg == 'INvalid Address') {
            Alert.alert('Invalid Address', address, [
              {
                text: 'OK',
                onPress: () => {
                  setAddress('');
                },
              },
            ]);
          } else {
            Toast.showWithGravity(
              'Queries Raised Successfully',
              Toast.LONG,
              Toast.CENTER,
            );
            clearState();
          }
        }
      } catch (e) {
        console.log(e, 'err on QueryFormCall');
        Toast.showWithGravity(msg, Toast.LONG, Toast.CENTER);
        setLoader(false);
      }
    }
  };

  return (
    <>
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: Colors.PRIMARY,
        }}
      />
      <SafeAreaView style={style.container}>
        <AppHeader name={'Query Form'} leftImage={'back'} />
        <AppLoader loading={loader} />
        <KeyboardAwareScrollView style={style.container}>
          <View>
            <AppInput
              width={'90%'}
              backgroundColor={theme.background}
              // keyboardType={'number-pad'}
              fontColor={theme.text}
              fontSize={12}
              placeholder={'Enter the Email id'}
              placeholderTextColor={theme.text}
              borderWidth={0}
              borderRadius={8}
              height={45}
              alignSelf={'center'}
              value={email}
              onChangeText={text => {
                setEmail(text);
              }}
            />
            <AppInput
              width={'90%'}
              backgroundColor={theme.background}
              // keyboardType={'number-pad'}
              fontColor={theme.text}
              fontSize={12}
              placeholder={'Enter Wallet address'}
              placeholderTextColor={theme.text}
              borderWidth={0}
              borderRadius={8}
              height={45}
              alignSelf={'center'}
              value={address}
              onChangeText={text => {
                setAddress(text);
              }}
            />
            <AppInput
              width={'90%'}
              backgroundColor={theme.background}
              // keyboardType={'number-pad'}
              alignSelf={'center'}
              isMultiLine={true}
              textAlignVertical={'top'}
              fontColor={theme.text}
              fontSize={12}
              placeholder={'Enter your Queries'}
              placeholderTextColor={theme.text}
              borderWidth={0}
              borderRadius={8}
              height={100}
              value={query}
              onChangeText={text => {
                setQuery(text);
              }}
            />
            <AppButton
              width={'90%'}
              height={45}
              borderRadius={25}
              marginBottom={5}
              marginTop={20}
              alignSelf={'center'}
              backgroundColor={theme.primary}
              elevation={5}
              fontSize={14}
              fontColor={Colors.WHITE}
              fontWeight={'bold'}
              value={'Submit'}
              onPress={() => {
                QueryFormCall();
              }}
            />
          </View>
        </KeyboardAwareScrollView>
      </SafeAreaView>
    </>
  );
};
export default SupportTicket;
const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
  });
