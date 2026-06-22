import React, {useEffect, useContext, useState} from 'react';
import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  Keyboard,
  TouchableOpacity,
  Pressable,
  Dimensions,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import Clipboard from '@react-native-clipboard/clipboard';
import {Colors} from '../../../../Global/Theme/Colors';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {useDispatch, useSelector} from 'react-redux';
import {addScanDetails} from '../../../../Redux/Actions/scanDetailsAction';
import {useFocusEffect} from '@react-navigation/native';
import {selectedCurrencyList} from '../../../../Redux/Actions/selectedcurrencyListAction';
import {useNavigation} from '@react-navigation/native';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppButton from '../../../../Global/Components/AppButton';
import AppInput from '../../../../Global/Components/AppInput';
import {
  addWallet,
  setTransactionStatus,
  setWalletIndex,
} from '../../../../Redux/Actions/walletDetailsAction';
import {sleep} from '../../../../Global/Helper/Sleep';
import {getWalletDetailsWithPhrase} from '../../../../BlockChainActions/Wallet';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';

const {width: WIN_W} = Dimensions.get('window');
const INPUT_INNER_W = WIN_W - 60;

const ImportWithPharse = props => {
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);
  const isDark = theme?.theme === 'dark';
  const inputBg = isDark ? theme.PrimaryCardColor : '#FFFFFF';
  const borderC = isDark ? 'rgba(255,255,255,0.12)' : '#E5E7EB';
  const subtextC = isDark ? theme.greenText : '#6B7280';
  const titleC = isDark ? theme.text : '#111827';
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
    const phraseText = String(phrase || '');
    const wordsCount = phraseText.match(/(\w+)/g)?.length || 0;
    if ((!isEmpty(phraseText) && wordsCount == 12) || phraseText.length == 0) {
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
    setName(`${props?.currencyParam} Wallet ` + (walletList?.length + 1));
    setSaveSelectedWalletIndex(walletList?.length);
  };

  const seedvalidateMultiCoinNew = async () => {
    if (!isEmpty(phrase) && phrase.match(/(\w+)/g).length == 12) {
      setLoading(true);
      try {
        const {data, status} = await getWalletDetailsWithPhrase(
          phrase,
          props?.tokenType,
          '',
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
      setPhraseErr(true);
    }
  };

  function removeExtraSpaces(phrase) {
    const value = String(phrase || '');
    if (!isEmpty(value)) {
      return value.replace(/\s{2,}/g, ' ');
    } else {
      return '';
    }
  }

  return (
    <View style={style.container}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={style.scrollContent}>
        <View
          style={[
            style.formCard,
            {backgroundColor: inputBg, borderColor: borderC},
          ]}>
          <Text style={[style.label, {color: subtextC}]}>Wallet name</Text>
          <AppInput
            backgroundColor="transparent"
            fontColor={theme.text}
            fontSize={15}
            placeholderTextColor={isDark ? Colors.LIGHTGREY : '#9CA3AF'}
            placeholder={'Wallet name'}
            value={name}
            onChangeText={n => setName(n)}
            error={false}
            style={{borderColor: 'transparent'}}
            borderWidth={0}
            borderRadius={8}
            height={50}
            alignSelf="center"
            width={INPUT_INNER_W}
          />
          {nameErr && name.length == 0 && (
            <Text style={style.err}>Name is required</Text>
          )}
        </View>

        <View
          style={[
            style.formCard,
            {backgroundColor: inputBg, borderColor: borderC, marginTop: 12},
          ]}>
          <View style={style.phraseHeader}>
            <Text style={[style.label, {color: titleC, marginBottom: 0}]}>
              Recovery phrase
            </Text>
            <View style={style.phraseActions}>
              <TouchableOpacity
                style={style.iconBtn}
                onPress={() => navigation.navigate('AppScanner')}
                hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
                <Icon
                  type={AppIcons.AntDesign}
                  name="scan1"
                  color={isDark ? theme.text : '#111827'}
                  size={22}
                />
              </TouchableOpacity>
              <Pressable onPress={fetchCopiedText} style={style.pasteBtn}>
                <Text style={style.pasteTxt}>Paste</Text>
              </Pressable>
            </View>
          </View>

          <AppInput
            isMultiLine
            numberOfLines={6}
            textAlignVertical="top"
            backgroundColor="transparent"
            fontColor={theme.text}
            fontSize={15}
            placeholderTextColor={isDark ? Colors.LIGHTGREY : '#9CA3AF'}
            placeholder="word1 word2 word3 ... (12 words)"
            value={phrase}
            onChangeText={p => {
              const cleanedPhrase = removeExtraSpaces(p);
              setPhrase(cleanedPhrase);
            }}
            error={false}
            style={{
              borderColor: 'transparent',
              marginTop: 8,
              marginVertical: 0,
            }}
            borderWidth={0}
            borderRadius={8}
            height={200}
            alignSelf="center"
            width={INPUT_INNER_W}
          />
          {phraseErr && phrase.length != 0 && (
            <Text style={style.err}>Invalid mnemonic phrase (need 12 words)</Text>
          )}
          {phraseErr && phrase.length == 0 && (
            <Text style={style.err}>Recovery phrase is required</Text>
          )}
        </View>

        <Text style={[style.des, {color: subtextC}]}>
          Typically 12 words, separated by single spaces. Lowercase is fine.
        </Text>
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
          backgroundColor={theme.primary}
          fontColor={theme.background}
          fontFamily={Fonts.Bold}
          value={'IMPORT'}
          width={'90%'}
          onPress={() => {
            if (loading == false && isDisabled == false) {
              Keyboard.dismiss();
              seedvalidateMultiCoinNew();
            }
          }}
        />
      </View>
    </View>
  );
};

export default ImportWithPharse;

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
      marginHorizontal: 16,
      marginTop: 12,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 20,
    },
    formCard: {
      borderWidth: 1,
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 12,
    },
    label: {
      fontFamily: Fonts.Bold,
      fontSize: 12,
      letterSpacing: 0.3,
      textTransform: 'uppercase',
      marginBottom: 6,
    },
    phraseHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    phraseActions: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    iconBtn: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor:
        theme?.theme === 'dark' ? 'rgba(255,255,255,0.06)' : '#F3F4F6',
    },
    pasteBtn: {
      marginLeft: 6,
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 10,
      backgroundColor:
        theme?.theme === 'dark' ? 'rgba(4, 89, 186, 0.25)' : '#E8F5FA',
    },
    pasteTxt: {
      fontFamily: Fonts.Bold,
      fontSize: 13,
      color: '#0459BA',
    },
    err: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: '#DC2626',
      marginTop: 8,
    },
  });
