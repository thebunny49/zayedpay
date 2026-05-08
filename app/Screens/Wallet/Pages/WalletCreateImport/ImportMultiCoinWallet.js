import React, {useEffect, useContext, useState, useCallback} from 'react';
import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Pressable,
  StatusBar,
  ActivityIndicator,
  Platform,
  Keyboard,
  KeyboardAvoidingView,
  Dimensions,
} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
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
import {
  addWallet,
  setTransactionStatus,
  setWalletIndex,
} from '../../../../Redux/Actions/walletDetailsAction';
import {useNavigation} from '@react-navigation/native';
import {getWalletDetailsWithPhrase} from '../../../../BlockChainActions/Wallet';
import AppHeader from '../../../../Global/Components/AppHeader';
import LinearGradient from 'react-native-linear-gradient';

const {width: WIN_W} = Dimensions.get('window');
const INPUT_INNER_W = WIN_W - 60;

const ImportMultiCoinWallet = () => {
  const theme = useContext(themeContext);
  const insets = useSafeAreaInsets();
  const isDark = theme?.theme === 'dark';
  const s = makeStyles(isDark);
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
  const dispatch = useDispatch();
  const scanDetailFromRedux = useSelector(
    state => state.scanDataReducer.scanData,
  );
  const defaultCurrency = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );
  const QRcodeAddress = scanDetailFromRedux;

  const inputBg = isDark ? theme.PrimaryCardColor : '#FFFFFF';
  const borderC = isDark ? 'rgba(255,255,255,0.12)' : '#E5E7EB';
  const subtextC = isDark ? theme.greenText : '#6B7280';
  const titleC = isDark ? theme.text : '#111827';

  const fetchCopiedText = async () => {
    const text = await Clipboard.getString();
    const cleanedPhrase = removeExtraSpaces(text);
    setPhrase(cleanedPhrase?.trim());
  };

  useEffect(() => {
    dispatch(addScanDetails(''));
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      const cleanedPhrase = removeExtraSpaces(QRcodeAddress);
      setPhrase(cleanedPhrase);
    }, [QRcodeAddress]),
  );

  useEffect(() => {
    if (
      (!isEmpty(phrase) && phrase?.match?.(/(\w+)/g)?.length == 12) ||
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

  const ctaDisabled = loading || isDisabled;

  return (
    <SafeAreaView style={[s.screen, {backgroundColor: theme.background}]} edges={['top', 'left', 'right']}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.background}
      />
      <AppHeader name={'Import multi-coin wallet'} leftImage={'CreateBack'} />

      <KeyboardAvoidingView
        style={s.flex1}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
        <ScrollView
          style={s.flex1}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            s.scrollContent,
            {paddingBottom: 100 + insets.bottom},
          ]}>
          <Text style={[s.pageTitle, {color: titleC}]}>Enter your recovery phrase</Text>
          <Text style={[s.pageSub, {color: subtextC}]}>
            Your 12-word phrase stays on this device. We never see or store it.
          </Text>

          <View style={[s.formCard, {backgroundColor: inputBg, borderColor: borderC}]}>
            <Text style={[s.label, {color: subtextC}]}>Wallet name</Text>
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
              <Text style={s.err}>Name is required</Text>
            )}
          </View>

          <View style={[s.formCard, {backgroundColor: inputBg, borderColor: borderC, marginTop: 12}]}>
            <View style={s.phraseHeader}>
              <Text style={[s.label, {color: titleC, marginBottom: 0}]}>
                Recovery phrase
              </Text>
              <View style={s.phraseActions}>
                <TouchableOpacity
                  style={s.iconBtn}
                  onPress={() => navigation.navigate('AppScanner')}
                  hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
                  <Icon
                    type={AppIcons.AntDesign}
                    name="scan1"
                    color={isDark ? theme.text : '#111827'}
                    size={22}
                  />
                </TouchableOpacity>
                <Pressable onPress={fetchCopiedText} style={s.pasteBtn}>
                  <Text style={s.pasteTxt}>Paste</Text>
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
              <Text style={s.err}>Invalid mnemonic phrase (need 12 words)</Text>
            )}
            {phraseErr && phrase.length == 0 && (
              <Text style={s.err}>Recovery phrase is required</Text>
            )}
          </View>

          <Text style={[s.hint, {color: subtextC}]}>
            Typically 12 words, separated by single spaces. Lowercase is fine.
          </Text>
        </ScrollView>

        <View
          style={[
            s.bottomBar,
            {paddingBottom: 12 + insets.bottom, backgroundColor: theme.background},
          ]}>
          <Pressable
            onPress={() => {
              if (!loading && !isDisabled) {
                Keyboard.dismiss();
                seedvalidateMultiCoin();
              }
            }}
            disabled={ctaDisabled}
            style={({pressed}) => [
              s.ctaWrap,
              ctaDisabled && s.ctaDisabled,
              pressed && !ctaDisabled && {opacity: 0.96},
            ]}>
            <LinearGradient
              colors={['#0133A0', '#0459BA', '#0774CC', '#5BC4EB']}
              start={{x: 0, y: 0.5}}
              end={{x: 1, y: 0.5}}
              style={s.ctaGradient}>
              {loading ? (
                <ActivityIndicator color={Colors.WHITE} size="small" />
              ) : (
                <Text style={s.ctaText}>Import wallet</Text>
              )}
            </LinearGradient>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ImportMultiCoinWallet;

function makeStyles(isDark) {
  return StyleSheet.create({
    screen: {flex: 1},
    flex1: {flex: 1},
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 8,
    },
    pageTitle: {
      fontFamily: Fonts.Bold,
      fontSize: 20,
      lineHeight: 26,
    },
    pageSub: {
      fontFamily: Fonts.Medium,
      fontSize: 14,
      lineHeight: 20,
      marginTop: 8,
      marginBottom: 20,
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
      backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#F3F4F6',
    },
    pasteBtn: {
      marginLeft: 6,
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 10,
      backgroundColor: isDark ? 'rgba(4, 89, 186, 0.25)' : '#E8F5FA',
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
    hint: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 12,
    },
    bottomBar: {
      paddingHorizontal: 16,
      paddingTop: 8,
    },
    ctaWrap: {
      borderRadius: 29,
      overflow: 'hidden',
      minHeight: 58,
    },
    ctaGradient: {
      minHeight: 58,
      paddingVertical: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    ctaText: {
      color: Colors.WHITE,
      fontFamily: Fonts.Medium,
      fontSize: 16,
    },
    ctaDisabled: {opacity: 0.5},
  });
}
