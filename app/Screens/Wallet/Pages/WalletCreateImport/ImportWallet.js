import React, {useContext, useCallback} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  StyleSheet,
  ScrollView,
  BackHandler,
  ActivityIndicator,
  StatusBar,
  Image,
  Pressable,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {useDispatch} from 'react-redux';
import {importWallet} from '../../../../Redux/Actions/importWalletAction';
import {useFocusEffect} from '@react-navigation/native';
import {Colors} from '../../../../Global/Theme/Colors';
import {Images} from '../../../../assets/Images/Images';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppMainHeader from '../../../../Global/Components/AppMainHeader';
import {CurrencyImages} from '../../../../assets/Images/CurrencyImages';
import {importWalletList} from '../../../../BlockChainActions/WalletDatas';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';

const ImportWallet = props => {
  //redux
  const dispatch = useDispatch();
  const setImportDetailsRedux = item => dispatch(importWallet(item));

  //theme config
  const theme = useContext(themeContext);
  const s = staticStyles;
  const isDark = theme?.theme === 'dark';

  const routes = props.navigation.getState()?.routes;
  const prevRoute = routes[routes.length - 2];

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (prevRoute?.name == 'CreateWallet') {
          props.navigation.navigate('CreateWallet');
        } else {
          props.navigation.navigate('Onboarding');
        }
        return true;
      };
      const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => sub.remove();
    }, [prevRoute?.name, props.navigation]),
  );

  const nav = (tokenType, currencySymbol, evmType) => {
    setImportDetailsRedux({
      currency: currencySymbol,
      tokenType: tokenType,
      evmType: evmType,
    });

    if (tokenType != 'MultiCoinToken') {
      props.navigation.push('ImportWalletTab');
    } else {
      props.navigation.push('ImportMultiCoinWallet');
    }
  };

  const cardBg = isDark ? theme.PrimaryCardColor : '#FFFFFF';
  const borderC = isDark ? 'rgba(255,255,255,0.12)' : '#E5E7EB';
  const featureBorderC = isDark ? 'rgba(100, 180, 255, 0.35)' : '#BEDDDF';
  const subtext = isDark ? theme.greenText : '#6B7280';
  const titleC = isDark ? theme.text : '#111827';
  const screenBg = theme.background;

  return (
    <>
      <SafeAreaView style={{flex: 0, backgroundColor: Colors.PRIMARY}} />
      <SafeAreaView style={[s.screen, {backgroundColor: screenBg}]}>
        <StatusBar
          barStyle={isDark ? 'light-content' : 'dark-content'}
          backgroundColor={screenBg}
        />
        <AppMainHeader
          name={'Import Wallet'}
          leftImage={
            prevRoute?.name == 'CreateWallet'
              ? 'importWalletBackAfterCreate'
              : 'importWalletBackInitial'
          }
        />

        {importWalletList?.length == 0 ? (
          <View style={s.loaderWrap}>
            <ActivityIndicator size="large" color="#0459BA" />
          </View>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingTop: 8,
              paddingBottom: 30,
            }}>
            {/* <Text style={[s.pageTitle, {color: titleC}]}>Import a wallet</Text> */}
            <Text style={[s.pageSubtitle, {color: subtext}]}>
              Choose how you want to import. Multi-coin supports ETH, BNB, and Polygon.
            </Text>

            <Pressable
              onPress={() => nav('MultiCoinToken', 'MultiCoin')}
              style={({pressed}) => [
                s.featureCard,
                {
                  backgroundColor: isDark ? 'rgba(4, 89, 186, 0.12)' : '#E8F5FA',
                  borderColor: featureBorderC,
                  opacity: pressed ? 0.96 : 1,
                },
              ]}>
              <View style={[s.featureIcon, isDark && s.featureIconDark]}>
                <Image source={Images.currentLogo} style={s.featureLogo} resizeMode="contain" />
              </View>
              <View style={s.rowTextBlock}>
                <Text style={[s.cardTitle, {color: isDark ? theme.text : '#124A9E'}]}>
                  Multi-Coin Wallet
                </Text>
                <Text style={[s.cardSub, {color: subtext}]}>
                  One recovery phrase for all supported networks
                </Text>
              </View>
              <View style={[s.arrowBox, isDark && s.arrowBoxDark]}>
                <Icon
                  type={AppIcons.Feather}
                  name="chevron-right"
                  size={20}
                  color={isDark ? theme.greenText : '#6B7280'}
                />
              </View>
            </Pressable>

            <Text style={[s.sectionLabel, {color: subtext, marginTop: 22}]}>
              Single-chain wallets
            </Text>

            {importWalletList?.map(item => (
              <Pressable
                key={item._id}
                onPress={() => nav(item.tokenType, item.currencySymbol, item?.evmType)}
                style={({pressed}) => [
                  s.optionRow,
                  {
                    backgroundColor: cardBg,
                    borderColor: borderC,
                    opacity: pressed ? 0.95 : 1,
                  },
                ]}>
                <View style={[s.tokenIconWrap, isDark && s.tokenIconWrapDark]}>
                  {CurrencyImages(
                    item?.imgUrl,
                    item?.tokenType,
                    item?.currencySymbol,
                    item?.capId,
                  )}
                </View>
                <View style={s.rowTextBlock}>
                  <Text style={[s.cardTitle, {color: titleC}]} numberOfLines={1}>
                    {item.currencyName}
                  </Text>
                  <Text style={[s.cardSub, {color: subtext}]} numberOfLines={1}>
                    Import with seed phrase or private key
                  </Text>
                </View>
                <View style={[s.arrowBox, isDark && s.arrowBoxDark]}>
                  <Icon
                    type={AppIcons.Feather}
                    name="chevron-right"
                    size={20}
                    color={isDark ? theme.greenText : '#6B7280'}
                  />
                </View>
              </Pressable>
            ))}
          </ScrollView>
        )}
      </SafeAreaView>
    </>
  );
};

export default ImportWallet;
const staticStyles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  loaderWrap: {
    flex: 1,
    minHeight: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageTitle: {
    fontFamily: Fonts.Bold,
    fontSize: 22,
    lineHeight: 28,
  },
  pageSubtitle: {
    fontFamily: Fonts.Medium,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 20,
  },
  featureCard: {
    minHeight: 88,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 12,
  },
  featureIconDark: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(255,255,255,0.12)',
  },
  featureLogo: {
    width: 32,
    height: 32,
  },
  optionRow: {
    minHeight: 76,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tokenIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    overflow: 'hidden',
  },
  tokenIconWrapDark: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  rowTextBlock: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    fontFamily: Fonts.Medium,
    fontSize: 16,
    lineHeight: 22,
  },
  cardSub: {
    fontFamily: Fonts.Medium,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
  sectionLabel: {
    fontFamily: Fonts.Bold,
    fontSize: 12,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  arrowBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F4F4F4',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginLeft: 8,
  },
  arrowBoxDark: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.12)',
  },
});
