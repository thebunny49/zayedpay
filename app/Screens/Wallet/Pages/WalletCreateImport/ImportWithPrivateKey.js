import React, {useEffect, useContext, useState} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  TouchableWithoutFeedback,
  StyleSheet,
  ScrollView,
  Keyboard,
  TouchableOpacity,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import Clipboard from '@react-native-clipboard/clipboard';
import {Colors} from '../../../../Global/Theme/Colors';
import {useDispatch, useSelector} from 'react-redux';
import {useFocusEffect} from '@react-navigation/native';
import {addScanDetails} from '../../../../Redux/Actions/scanDetailsAction';
import {selectedCurrencyList} from '../../../../Redux/Actions/selectedcurrencyListAction';
import {useNavigation} from '@react-navigation/native';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppButton from '../../../../Global/Components/AppButton';
import AppInput from '../../../../Global/Components/AppInput';
import {getWalletDetailsWithPhrase} from '../../../../BlockChainActions/Wallet';
import {
  addWallet,
  setTransactionStatus,
  setWalletIndex,
} from '../../../../Redux/Actions/walletDetailsAction';
import {sleep} from '../../../../Global/Helper/Sleep';
import isEmpty from '../../../../Global/Helper/isEmpty';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';

const ImportWithPrivateKey = props => {
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);

  const walletList = useSelector(state => state.walletReducer.walletList);
  const [name, setName] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [privateKeyErr, setPrivateKeyErr] = useState(false);
  const [nameErr, setNameErr] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saveSelectedWalletIndexState, setSaveSelectedWalletIndex] =
    useState(0);
  const [isDisabled, setDisabled] = useState(false);
  const navigation = useNavigation();

  const fetchCopiedText = async () => {
    const text = await Clipboard.getString();
    setPrivateKey(text);
  };

  useEffect(() => {
    setScanDetails('');
  }, []);
  const dispatch = useDispatch();
  const setScanDetails = item => dispatch(addScanDetails(item));
  const scanDetailFromRedux = useSelector(
    state => state.scanDataReducer.scanData,
  );
  const defaultCurrency = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );

  var QRcodeAddress = scanDetailFromRedux;

  useFocusEffect(
    React.useCallback(() => {
      // Add Event Listener for hardwareBackPress

      setPrivateKey(QRcodeAddress);
      return () => {
        // Once the Screen gets blur Remove Event Listener
      };
    }, [QRcodeAddress]),
  );

  useEffect(() => {
    if (!isEmpty(privateKey) || privateKey?.length == 0) {
      setPrivateKeyErr(false);
    } else {
      setPrivateKeyErr(true);
    }
  }, [privateKey]);

  useEffect(() => {
    if (name.length == 0) {
      setNameErr(true);
    } else {
      setNameErr(false);
    }
  }, [name]);

  useEffect(() => {
    getWalletData();
  }, []);

  const getWalletData = () => {
    setName(`${props?.currencyParam} Wallet ` + (walletList?.length + 1));
    setSaveSelectedWalletIndex(walletList?.length);
  };

  const seedvalidateUsingPrivateKey = async () => {
    if (!isEmpty(privateKey)) {
      setLoading(true);
      try {
        const {data, status} = await getWalletDetailsWithPhrase(
          '',
          props?.tokenType,
          privateKey,
          defaultCurrency?.symbol,
          name,
          props?.evmType,
        );
        setLoading(false);
        if (status) {
          if (walletList?.length != 0) {
            dispatch(addWallet([...walletList, ...[data]]));
          } else {
            dispatch(addWallet([data]));
          }
          setDisabled(true);
          dispatch(setWalletIndex(saveSelectedWalletIndexState));
          dispatch(selectedCurrencyList(data));
          dispatch(
            setTransactionStatus({
              msg: 'Wallet Imported Successfully.',
            }),
          );
          navigation.navigate('WalletHome');
        }
      } catch (e) {
        setLoading(false);
        console.log('seedvalidateMultiCoin err', e);
        alert('Something went wrong!');
      }
    } else {
      setLoading(false);
      setPrivateKeyErr(true);
    }
  };

  return (
    <SafeAreaView style={style.container}>
      <ScrollView>
        <View style={style.viewStyle}>
          <AppInput
            backgroundColor={
              theme.theme != 'dark'
                ? theme.cardBackground
                : theme.PrimaryCardColor
            }
            fontColor={theme.text}
            fontSize={12}
            placeholderTextColor={Colors.GREY}
            placeholder={'Wallet Name'}
            value={name}
            onChangeText={name => {
              setName(name);
            }}
            error={nameErr}
            style={{borderColor: 'transparent'}}
            borderRadius={8}
            height={50}
            alignSelf={'center'}
          />
          {nameErr == true && name.length == 0 && (
            <Text style={style.invalidprivateKeyTxt}>field required</Text>
          )}
        </View>

        <View style={style.viewStyle2}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
            <Text
              style={{
                color: theme.text,
                fontSize: 16,
                fontFamily: Fonts.Medium,
              }}>
              Private Key
            </Text>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <TouchableOpacity
                onPress={() => {
                  navigation.navigate('AppScanner');
                }}>
                <Icon
                  type={AppIcons.AntDesign}
                  name={'scan1'}
                  color={theme.text}
                  size={20}
                />
              </TouchableOpacity>
              <TouchableWithoutFeedback onPress={fetchCopiedText}>
                <Text style={style.paste}> PASTE</Text>
              </TouchableWithoutFeedback>
            </View>
          </View>

          <AppInput
            isMultiLine={true}
            textAlignVertical={'top'}
            backgroundColor={
              theme.theme != 'dark'
                ? theme.cardBackground
                : theme.PrimaryCardColor
            }
            fontColor={theme.text}
            fontSize={12}
            placeholderTextColor={Colors.GREY}
            placeholder={'Private Key'}
            value={privateKey}
            error={privateKeyErr}
            onChangeText={privateKey => {
              setPrivateKey(privateKey);
            }}
            style={{borderColor: 'transparent'}}
            borderRadius={8}
            height={100}
            alignSelf={'center'}
          />

          {privateKeyErr == true && (
            <Text style={style.invalidprivateKeyTxt}>field required</Text>
          )}
        </View>
        <Text style={style.des}>Typically 64 alphanumeric characters.</Text>
      </ScrollView>

      <View style={{flex: 1, justifyContent: 'flex-end', marginBottom: 60}}>
        <AppButton
          borderRadius={25}
          marginBottom={5}
          marginTop={10}
          alignSelf={'center'}
          loading={loading}
          disabled={loading}
          elevation={5}
          fontSize={14}
          width={'90%'}
          backgroundColor={theme.primary}
          fontColor={theme.background}
          fontFamily={Fonts.Bold}
          value={'IMPORT'}
          onPress={() => {
            if (loading == false && isDisabled == false) {
              Keyboard.dismiss();
              seedvalidateUsingPrivateKey();
            }
          }}
        />
      </View>
    </SafeAreaView>
  );
};

export default ImportWithPrivateKey;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    continueBtn: {
      borderRadius: 5,
      height: 45,
      width: '90%',
      alignSelf: 'center',
      marginTop: 20,
      backgroundColor: Colors.PRIMARY,
    },
    des: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      marginHorizontal: 20,
      color: Colors.GREY,
    },
    paste: {
      fontFamily: Fonts.Bold,
      fontSize: 14,
      color: Colors.GREY,
      alignSelf: 'flex-end',
    },
    invalidprivateKeyTxt: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: 'red',
      alignSelf: 'flex-start',
    },
    viewStyle: {
      marginHorizontal: 20,
      marginTop: '2%',
    },
    viewStyle2: {
      marginHorizontal: 20,
      marginTop: '5%',
    },
  });
