import React, {useContext, useState} from 'react';
import {ScrollView, Text, View, Image, StyleSheet} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {getTabBarScrollClearance} from '../../../Navigations/BottomTab/tabBarLayout';
import {useIsBottomTabScreen} from '../../../Navigations/BottomTab/useIsBottomTabScreen';
import themeContext from '../../../Global/Theme/themeContext';
import {useFocusEffect} from '@react-navigation/native';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {useSelector} from 'react-redux';
import isEmpty from '../../../Global/Helper/isEmpty';
import AppMainHeader from '../../../Global/Components/AppMainHeader';
import {Images} from '../../../assets/Images/Images';
import {useTranslation} from 'react-i18next';
import LanguageSwitcher from '../../../localization/LanguageSwitcher';
import {useDirection} from '../../../localization/DirectionProvider';
import SettingsListRow from '../Components/SettingsListRow';
import SettingsSection from '../Components/SettingsSection';
import AppTouchable from '../../../Global/Components/AppTouchable';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import LinearGradient from 'react-native-linear-gradient';

const ICON_BACKGROUNDS = {
  wallet: '#DBEAFE',
  security: '#FEF3C7',
  currency: '#DCFCE7',
  language: '#E0E7FF',
  query: '#F3E8FF',
  connect: '#E0F2FE',
  about: '#FCE7F3',
};

const SettingsHome = props => {
  const insets = useSafeAreaInsets();
  const isInBottomTab = useIsBottomTabScreen();
  const scrollBottomPadding = isInBottomTab
    ? getTabBarScrollClearance(insets)
    : insets.bottom + 24;
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {textAlign, writingDirection, isRtl, rowDirection} = useDirection();
  const isDark = theme.theme === 'dark';

  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const [walletDetails, setWalletDetails] = useState([]);

  useFocusEffect(
    React.useCallback(() => {
      if (!isEmpty(walletList)) {
        getWalletData();
      }
      return () => {};
    }, [selectedWalletIndex, walletList]),
  );

  const getWalletData = () => {
    const idx =
      typeof selectedWalletIndex === 'number' && selectedWalletIndex >= 0
        ? selectedWalletIndex
        : 0;
    setWalletDetails(walletList[idx] || walletList[0] || []);
  };

  const screenBg = isDark ? theme.background : '#F5F7FA';
  const cardBg = isDark ? theme.PrimaryCardColor : '#FFFFFF';
  const sectionTitleColor = isDark ? theme.greenText : '#64748B';
  const sectionBorderColor = isDark ? '#1F2937' : '#E5E7EB';
  const walletName =
    walletDetails?.length !== 0
      ? walletDetails?.[0]?.walletName?.slice(0, 24)
      : t('settings.walletTitle');

  return (
    <View style={[styles.screen, {backgroundColor: screenBg}]}>
      <AppMainHeader name={t('settings.title')} leftImage={'backMain'} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {paddingBottom: scrollBottomPadding},
        ]}>
        <View style={styles.content}>
          <AppTouchable
            onPress={() => props.navigation.navigate('WalletList')}
            style={styles.walletHeroTouch}>
            <LinearGradient
              colors={['#0133A0', '#0459BA', '#0774CC']}
              start={{x: 0, y: 0.5}}
              end={{x: 1, y: 0.5}}
              style={[styles.walletHero, {flexDirection: rowDirection}]}>
              <View
                style={[
                  styles.walletHeroIcon,
                  {backgroundColor: 'rgba(255,255,255,0.18)'},
                ]}>
                <Image
                  source={Images.Wallet}
                  style={styles.walletHeroImage}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.walletHeroText}>
                <Text style={[styles.walletHeroLabel, {textAlign}]}>
                  {t('settings.walletTitle')}
                </Text>
                <Text
                  style={[styles.walletHeroName, {textAlign}]}
                  numberOfLines={1}>
                  {walletName}
                </Text>
              </View>
              <Icon
                type={AppIcons.Feather}
                name={isRtl ? 'chevron-left' : 'chevron-right'}
                color="#FFFFFF"
                size={22}
              />
            </LinearGradient>
          </AppTouchable>

          <SettingsSection
            title={t('settings.preference')}
            textAlign={textAlign}
            writingDirection={writingDirection}
            titleColor={sectionTitleColor}
            cardColor={cardBg}
            borderColor={sectionBorderColor}
            style={styles.firstSection}>
            <SettingsListRow
              isRtl={isRtl}
              theme={theme}
              title={t('settings.languageLabel')}
              subtitle={t('settings.languageDescription')}
              iconSource={Images.Appearances}
              darkIconSource={Images.DarkAppearance}
              iconBg={ICON_BACKGROUNDS.language}
              inGroup
              leading={
                <View
                  style={{
                    width: '100%',
                    alignItems: isRtl ? 'flex-start' : 'flex-end',
                  }}>
                  <LanguageSwitcher compact />
                </View>
              }
            />
            <SettingsListRow
              isRtl={isRtl}
              onPress={() => props.navigation.navigate('SecurityHome')}
              theme={theme}
              title={t('settings.securityTitle')}
              subtitle={t('settings.securityDescription')}
              iconSource={Images.security}
              darkIconSource={Images.DarkSecurity}
              iconBg={ICON_BACKGROUNDS.security}
              inGroup
            />
            <SettingsListRow
              isRtl={isRtl}
              onPress={() => props.navigation.navigate('SelectFiatCurrency')}
              theme={theme}
              title={t('settings.currencyTitle')}
              subtitle={t('settings.currencyDescription')}
              iconSource={Images.Currencys}
              darkIconSource={Images.DarkCurreny}
              iconBg={ICON_BACKGROUNDS.currency}
              inGroup
              isLast
            />
          </SettingsSection>

          <SettingsSection
            title={t('settings.supportSection')}
            textAlign={textAlign}
            writingDirection={writingDirection}
            titleColor={sectionTitleColor}
            cardColor={cardBg}
            borderColor={sectionBorderColor}>
            <SettingsListRow
              isRtl={isRtl}
              onPress={() => props.navigation.navigate('Support')}
              theme={theme}
              title={t('settings.queryTitle')}
              subtitle={t('settings.queryDescription')}
              iconSource={Images.Query}
              darkIconSource={Images.DarkQuery}
              iconBg={ICON_BACKGROUNDS.query}
              inGroup
            />
            {/* <SettingsListRow
              isRtl={isRtl}
              onPress={() => props.navigation.navigate('ConnectOwnWallet')}
              theme={theme}
              title={t('settings.blankScreenTitle')}
              subtitle={t('settings.blankScreenDescription')}
              iconSource={Images.walletConnect}
              darkIconSource={Images.DarkWalletConnect}
              iconBg={ICON_BACKGROUNDS.connect}
              inGroup
            /> */}
            <SettingsListRow
              isRtl={isRtl}
              onPress={() => props.navigation.navigate('AboutUs')}
              theme={theme}
              title={t('settings.aboutUsTitle')}
              subtitle={t('settings.aboutUsDescription')}
              iconSource={Images.About}
              darkIconSource={Images.DarkAbout}
              iconBg={ICON_BACKGROUNDS.about}
              inGroup
              isLast
            />
          </SettingsSection>
        </View>
      </ScrollView>
    </View>
  );
};

export default SettingsHome;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    marginHorizontal: 16,
  },
  firstSection: {
    marginTop: 8,
  },
  walletHeroTouch: {
    marginTop: 12,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 10,
  },
  walletHero: {
    paddingHorizontal: 16,
    paddingVertical: 18,
    borderRadius: 18,
    alignItems: 'center',
  },
  walletHeroIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletHeroImage: {
    width: 28,
    height: 28,
    tintColor: '#FFFFFF',
  },
  walletHeroText: {
    flex: 1,
    marginHorizontal: 14,
  },
  walletHeroLabel: {
    fontFamily: Fonts.Medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.82)',
  },
  walletHeroName: {
    marginTop: 4,
    fontFamily: Fonts.Bold,
    fontSize: 18,
    color: '#FFFFFF',
  },
});
