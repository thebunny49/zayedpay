import React, {useEffect, useContext, useState} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  TouchableWithoutFeedback,
  StyleSheet,
  ScrollView,
  Keyboard,
  Image,
  TouchableOpacity,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import Clipboard from '@react-native-clipboard/clipboard';
import {Colors} from '../../../../Global/Theme/Colors';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {useDispatch, useSelector} from 'react-redux';
import {useFocusEffect} from '@react-navigation/native';
import {addScanDetails} from '../../../../Redux/Actions/scanDetailsAction';
import {selectedCurrencyList} from '../../../../Redux/Actions/selectedcurrencyListAction';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppInput from '../../../../Global/Components/AppInput';
import AppButton from '../../../../Global/Components/AppButton';
import {
  addWallet,
  setTransactionStatus,
  setWalletIndex,
} from '../../../../Redux/Actions/walletDetailsAction';
import {useNavigation} from '@react-navigation/native';
import {getWalletDetailsWithPhrase} from '../../../../BlockChainActions/Wallet';
import {sleep} from '../../../../Global/Helper/Sleep';
import {Images} from '../../../../assets/Images/Images';

const ImportMultiCoinWallet = props => {
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);
  const walletList = useSelector(state => state.walletReducer.walletList);
  const [name, setName] = useState('');
  const [phrase, setPhrase] = useState('');
  const [phraseErr, setPhraseErr] = useState(false);
  const [nameErr, setNameErr] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saveSelectedWalletIndexState, setSaveSelectedWalletIndex] =
    useState(0);
  const [isDisabled, setDisabled] = useState(false);
  const navigation = useNavigation();

  const fetchCopiedText = async () => {
    const text = await Clipboard.getString();
    const cleanedPhrase = removeExtraSpaces(text);
    setPhrase(cleanedPhrase?.trim());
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
      const cleanedPhrase = removeExtraSpaces(QRcodeAddress);
      setPhrase(cleanedPhrase);
      return () => {
        // Once the Screen gets blur Remove Event Listener
      };
    }, [QRcodeAddress]),
  );

  useEffect(() => {
    if (
      (!isEmpty(phrase) && phrase.match(/(\w+)/g).length == 12) ||
      phrase.length == 0
    ) {
      setPhraseErr(false);
    } else {
      setPhraseErr(true);
    }
  }, [phrase]);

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
    setName(`Multi Coin Wallet ` + (walletList?.length + 1));
    setSaveSelectedWalletIndex(walletList?.length);
  };

  const seedvalidateMultiCoin = async () => {
    if (!isEmpty(phrase) && phrase.match(/(\w+)/g).length == 12) {
      setLoading(true);
      try {
        const {data, status} = await getWalletDetailsWithPhrase(
          phrase,
          '',
          '',
          defaultCurrency?.symbol,
          name,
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
      setPhraseErr(true);
    }
  };

  function removeExtraSpaces(phrase) {
    if (!isEmpty(phrase)) {
      return phrase.replace(/\s{2,}/g, ' ');
    } else {
      return phrase;
    }
  }

  return (
    <>
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: Colors.PRIMARY,
        }}
      />
      <View style={{backgroundColor: theme.background}}>
        <View
          style={{
            flexDirection: 'row',
            marginHorizontal: 20,
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 20,
          }}>
          <Icon
            type={AppIcons.EvilIcons}
            name={'chevron-left'}
            size={35}
            color={theme.text}
            onPress={() => {
              navigation.goBack();
            }}
          />
          <Text
            style={{
              fontFamily: Fonts.Bold,
              fontSize: 20,
              color: theme.text,
              flex: 1,
              textAlign: 'center',
              left: -10,
            }}>
            Import Wallet
          </Text>
        </View>
        <View style={{marginTop: 10}} />
      </View>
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
              placeholderTextColor={Colors.LIGHTGREY}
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
              <Text style={style.invalidPhraseTxt}>field required</Text>
            )}
          </View>

          <View style={style.viewStyle2}>
            <View
              style={{flexDirection: 'row', justifyContent: 'space-between'}}>
              <Text
                style={{
                  color: theme.text,
                  fontSize: 16,
                  fontFamily: Fonts.Medium,
                }}>
                Recovery Phrase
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
              placeholderTextColor={Colors.LIGHTGREY}
              placeholder={'Phrase'}
              value={phrase}
              onChangeText={phrase => {
                const cleanedPhrase = removeExtraSpaces(phrase);
                setPhrase(cleanedPhrase);
              }}
              error={phraseErr}
              style={{borderColor: 'transparent'}}
              borderRadius={8}
              height={200}
              alignSelf={'center'}
            />

            {phraseErr == true && phrase.length != 0 && (
              <Text style={style.invalidPhraseTxt}>
                Invalid mnemonic phrase
              </Text>
            )}
            {phraseErr == true && phrase.length == 0 && (
              <Text style={style.invalidPhraseTxt}>field required</Text>
            )}
          </View>
          <Text style={style.des}>
            Typically 12 words seperated by single spaces.
          </Text>
        </ScrollView>

        <View style={{flex: 1, justifyContent: 'flex-end', marginBottom: 60}}>
          <AppButton
            borderRadius={25}
            marginBottom={5}
            marginTop={10}
            width={'90%'}
            alignSelf={'center'}
            loading={loading}
            disabled={loading}
            elevation={5}
            fontSize={14}
            backgroundColor={theme.primary}
            fontColor={Colors.WHITE}
            fontFamily={Fonts.Bold}
            value={'IMPORT'}
            onPress={() => {
              if (loading == false && isDisabled == false) {
                Keyboard.dismiss();
                seedvalidateMultiCoin();
              }
            }}
          />
        </View>
      </SafeAreaView>
    </>
  );
};

export default ImportMultiCoinWallet;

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
      color: Colors.LIGHTGREY,
    },
    paste: {
      fontFamily: Fonts.Bold,
      fontSize: 14,
      color: Colors.LIGHTGREY,
      alignSelf: 'flex-end',
    },
    invalidPhraseTxt: {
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
