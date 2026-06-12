import React, {useContext, useCallback} from 'react';
import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  BackHandler,
  ActivityIndicator,
  StatusBar,
  Image,
  Pressable,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTranslation} from 'react-i18next';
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
import {useDirection} from '../../../../localization/DirectionProvider';

const ImportWallet2 = props => {
  const dispatch = useDispatch();
  const setImportDetailsRedux = item => dispatch(importWallet(item));
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {textAlign, writingDirection, rowDirection, isRtl} = useDirection();
  const insets = useSafeAreaInsets();
  const isDark = theme?.theme === 'dark';

  const routes = props.navigation.getState()?.routes;
  const prevRoute = routes?.[routes.length - 2];

  const goBackToCreate = useCallback(() => {
    if (prevRoute?.name === 'CreateWallet') {
      props.navigation.navigate('CreateWallet');
    } else {
      props.navigation.navigate('CreateWallet2');
    }
  }, [prevRoute?.name, props.navigation]);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        goBackToCreate();
        return true;
      };
      const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => sub.remove();
    }, [goBackToCreate]),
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
  const borderC = isDark ? '#1F2937' : '#E2E8F0';
  const featureBorderC = isDark ? 'rgba(100, 180, 255, 0.35)' : '#BEDDDF';
  const subtext = isDark ? theme.greenText : '#64748B';
  const titleC = isDark ? theme.text : '#111827';
  const screenBg = isDark ? theme.background : '#F5F7FA';
  const chevronName = isRtl ? 'chevron-left' : 'chevron-right';

  return (
    <View style={[styles.screen, {backgroundColor: screenBg}]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={screenBg}
      />
      <AppMainHeader
        name={t('importWalletScreen.title')}
        leftImage={'backMain'}
        onLeftPress={goBackToCreate}
      />

      {importWalletList?.length == 0 ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color={Colors.PRIMARY} />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: 24 + insets.bottom,
          }}>
          <Text
            style={[
              styles.pageTitle,
              {color: titleC, textAlign, writingDirection},
            ]}>
            {t('importWalletScreen.pageTitle')}
          </Text>
          <Text
            style={[
              styles.pageSubtitle,
              {color: subtext, textAlign, writingDirection},
            ]}>
            {t('importWalletScreen.pageSubtitle')}
          </Text>

          <Pressable
            onPress={() => nav('MultiCoinToken', 'MultiCoin')}
            style={({pressed}) => [
              styles.featureCard,
              {flexDirection: rowDirection},
              {
                backgroundColor: isDark ? 'rgba(4, 89, 186, 0.12)' : '#E8F5FA',
                borderColor: featureBorderC,
                opacity: pressed ? 0.96 : 1,
              },
            ]}>
            <View style={[styles.featureIcon, isDark && styles.featureIconDark]}>
              <Image
                source={Images.currentLogo}
                style={styles.featureLogo}
                resizeMode="contain"
              />
            </View>
            <View style={styles.rowTextBlock}>
              <Text
                style={[
                  styles.cardTitle,
                  {color: isDark ? theme.text : '#124A9E', textAlign, writingDirection},
                ]}>
                {t('importWalletScreen.multiCoinTitle')}
              </Text>
              <Text
                style={[
                  styles.cardSub,
                  {color: subtext, textAlign, writingDirection},
                ]}>
                {t('importWalletScreen.multiCoinSubtitle')}
              </Text>
            </View>
            <View style={[styles.arrowBox, isDark && styles.arrowBoxDark]}>
              <Icon
                type={AppIcons.Feather}
                name={chevronName}
                size={20}
                color={isDark ? theme.greenText : '#6B7280'}
              />
            </View>
          </Pressable>

          <Text
            style={[
              styles.sectionLabel,
              {color: subtext, marginTop: 22, textAlign, writingDirection},
            ]}>
            {t('importWalletScreen.singleChainSection')}
          </Text>

          {importWalletList?.map(item => (
            <Pressable
              key={item._id}
              onPress={() =>
                nav(item.tokenType, item.currencySymbol, item?.evmType)
              }
              style={({pressed}) => [
                styles.optionRow,
                {flexDirection: rowDirection},
                {
                  backgroundColor: cardBg,
                  borderColor: borderC,
                  opacity: pressed ? 0.95 : 1,
                },
              ]}>
              <View
                style={[styles.tokenIconWrap, isDark && styles.tokenIconWrapDark]}>
                {CurrencyImages(
                  item?.imgUrl,
                  item?.tokenType,
                  item?.currencySymbol,
                  item?.capId,
                )}
              </View>
              <View style={styles.rowTextBlock}>
                <Text
                  style={[
                    styles.cardTitle,
                    {color: titleC, textAlign, writingDirection},
                  ]}
                  numberOfLines={1}>
                  {item.currencyName}
                </Text>
                <Text
                  style={[
                    styles.cardSub,
                    {color: subtext, textAlign, writingDirection},
                  ]}
                  numberOfLines={1}>
                  {t('importWalletScreen.importMethod')}
                </Text>
              </View>
              <View style={[styles.arrowBox, isDark && styles.arrowBoxDark]}>
                <Icon
                  type={AppIcons.Feather}
                  name={chevronName}
                  size={20}
                  color={isDark ? theme.greenText : '#6B7280'}
                />
              </View>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

export default ImportWallet2;

const styles = StyleSheet.create({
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
    includeFontPadding: false,
  },
  pageSubtitle: {
    fontFamily: Fonts.Medium,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 20,
    includeFontPadding: false,
  },
  featureCard: {
    minHeight: 88,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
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
    marginEnd: 12,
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
    alignItems: 'center',
  },
  tokenIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginEnd: 12,
    overflow: 'hidden',
  },
  rowTextBlock: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    fontFamily: Fonts.Medium,
    fontSize: 16,
    lineHeight: 22,
    includeFontPadding: false,
  },
  cardSub: {
    fontFamily: Fonts.Medium,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
    includeFontPadding: false,
  },
  sectionLabel: {
    fontFamily: Fonts.Bold,
    fontSize: 12,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    includeFontPadding: false,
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
    marginStart: 8,
    flexShrink: 0,
  },
  arrowBoxDark: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.12)',
  },
  tokenIconWrapDark: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
});
