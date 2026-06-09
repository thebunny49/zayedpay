import React, {useContext, useState} from 'react';
import {ScrollView, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {getTabBarClearance} from '../../../Navigations/BottomTab/tabBarLayout';
import {Colors} from '../../../Global/Theme/Colors';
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

const SettingsHome = props => {
  const insets = useSafeAreaInsets();
  const isInBottomTab =
    props.navigation.getParent()?.getState?.()?.type === 'tab';
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {textAlign, writingDirection, isRtl} = useDirection();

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

  const cardStyle = {
    marginTop: 10,
    backgroundColor: theme.PrimaryCardColor,
    elevation: 1,
    shadowColor: Colors.GREY,
    shadowOffset: {width: 0, height: 2},
  };

  return (
    <View
      style={{flex: 1, backgroundColor: theme.background}}>
      <AppMainHeader name={t('settings.title')} leftImage={'backMain'} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View
          style={{
            marginHorizontal: 10,
            paddingBottom: isInBottomTab
              ? getTabBarClearance(insets)
              : insets.bottom + 24,
          }}>
            <SettingsListRow
              isRtl={isRtl}
              onPress={() => props.navigation.navigate('WalletList')}
              theme={theme}
              title={t('settings.walletTitle')}
              subtitle={
                walletDetails?.length !== 0
                  ? walletDetails?.[0]?.walletName?.slice(0, 20)
                  : undefined
              }
              iconSource={Images.Wallet}
              darkIconSource={Images.DarkWallet}
              style={cardStyle}
            />

            <View style={{marginTop: 15, marginHorizontal: 10}}>
              <Text
                style={{
                  fontFamily: Fonts.semiBold,
                  color: theme.text,
                  fontSize: 14,
                  textAlign,
                  writingDirection,
                }}>
                {t('settings.preference')}
              </Text>
            </View>

            {/* <SettingsListRow
              isRtl={isRtl}
              theme={theme}
              title={t('settings.languageLabel')}
              subtitle={t('settings.languageDescription')}
              iconSource={Images.Appearances}
              darkIconSource={Images.DarkAppearance}
              leading={
                <View
                  style={{
                    width: '100%',
                    alignItems: isRtl ? 'flex-start' : 'flex-end',
                  }}>
                  <LanguageSwitcher compact />
                </View>
              }
              style={cardStyle}
            /> */}

            <SettingsListRow
              isRtl={isRtl}
              onPress={() => props.navigation.navigate('SecurityHome')}
              theme={theme}
              title={t('settings.securityTitle')}
              subtitle={t('settings.securityDescription')}
              iconSource={Images.security}
              darkIconSource={Images.DarkSecurity}
              style={cardStyle}
            />

            <SettingsListRow
              isRtl={isRtl}
              onPress={() => props.navigation.navigate('SelectFiatCurrency')}
              theme={theme}
              title={t('settings.currencyTitle')}
              subtitle={t('settings.currencyDescription')}
              iconSource={Images.Currencys}
              darkIconSource={Images.DarkCurreny}
              style={cardStyle}
            />

            <SettingsListRow
              isRtl={isRtl}
              onPress={() => props.navigation.navigate('Support')}
              theme={theme}
              title={t('settings.queryTitle')}
              subtitle={t('settings.queryDescription')}
              iconSource={Images.Query}
              darkIconSource={Images.DarkQuery}
              style={{...cardStyle, shadowColor: theme.greenText}}
            />

            <SettingsListRow
              isRtl={isRtl}
              onPress={() => props.navigation.navigate('ConnectOwnWallet')}
              theme={theme}
              title={t('settings.blankScreenTitle')}
              subtitle={t('settings.blankScreenDescription')}
              iconSource={Images.walletConnect}
              darkIconSource={Images.DarkWalletConnect}
              style={cardStyle}
            />

            <SettingsListRow
              isRtl={isRtl}
              onPress={() => props.navigation.navigate('AboutUs')}
              theme={theme}
              title={t('settings.aboutUsTitle')}
              subtitle={t('settings.aboutUsDescription')}
              iconSource={Images.About}
              darkIconSource={Images.DarkAbout}
              style={{...cardStyle, shadowColor: theme.greenText}}
            />
          </View>
        </ScrollView>
    </View>
  );
};

export default SettingsHome;
