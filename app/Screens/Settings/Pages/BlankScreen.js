import React, {useCallback, useContext, useMemo} from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {useFocusEffect} from '@react-navigation/native';
import Toast from 'react-native-simple-toast';
import {Colors} from '../../../Global/Theme/Colors';
import themeContext from '../../../Global/Theme/themeContext';
import {Fonts} from '../../../assets/Fonts/Fonts';
import AppMainHeader from '../../../Global/Components/AppMainHeader';
import AppButton from '../../../Global/Components/AppButton';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../localization/DirectionProvider';
import {
  activateWalletForConnect,
  getEvmWalletEntry,
} from '../../../Global/Helper/activateWalletForConnect';
import {resolveEvmConnectAddress} from '../../../Global/Helper/resolveEvmConnectAddress';
import ConnectedSessions from '../../Wallet/Pages/WalletConnect/ConnectedSessions';

const shortAddr = addr => {
  if (!addr || typeof addr !== 'string') {
    return '';
  }
  return addr.length > 12
    ? `${addr.slice(0, 6)}...${addr.slice(-4)}`
    : addr;
};

const BlankScreen = props => {
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {textAlign, rowDirection, isRtl} = useDirection();
  const dispatch = useDispatch();
  const style = styles(theme);

  const walletList = useSelector(state => state.walletReducer.walletList) || [];
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );

  const activeAddress = useMemo(
    () => resolveEvmConnectAddress(walletList, selectedWalletIndex),
    [walletList, selectedWalletIndex],
  );

  const syncActiveWallet = useCallback(() => {
    if (!walletList?.length) {
      return;
    }
    activateWalletForConnect(
      walletList,
      selectedWalletIndex,
      dispatch,
    );
  }, [walletList, selectedWalletIndex, dispatch]);

  useFocusEffect(
    useCallback(() => {
      syncActiveWallet();
    }, [syncActiveWallet]),
  );

  const onSelectWallet = index => {
    const {ok} = activateWalletForConnect(walletList, index, dispatch);
    if (!ok) {
      Toast.show(t('walletConnect.noWalletAddress'));
    }
  };

  const onConnectPress = () => {
    if (!walletList?.length) {
      Toast.show(t('settings.blankScreenNoWallets'));
      return;
    }
    const {ok, address} = activateWalletForConnect(
      walletList,
      selectedWalletIndex,
      dispatch,
    );
    if (!ok || !address) {
      Toast.show(t('settings.blankScreenSelectFirst'));
      return;
    }
    props.navigation.navigate('AppScanner', {mode: 'walletConnect'});
  };

  const onAddWallet = () => {
    props.navigation.navigate('CreateWallet2');
  };

  return (
    <>
      <SafeAreaView style={style.topInset} />
      <SafeAreaView style={[style.screen, {backgroundColor: theme.background}]}>
        <AppMainHeader
          name={t('settings.blankScreenTitle')}
          leftImage={'backMain'}
        />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={style.scrollContent}>
          <View
            style={[
              style.card,
              {backgroundColor: theme.PrimaryCardColor},
            ]}>
            <Text style={[style.cardTitle, {color: theme.text, textAlign}]}>
              {t('settings.blankScreenHeading')}
            </Text>
            <Text style={[style.cardDesc, {textAlign}]}>
              {t('settings.blankScreenDetail')}
            </Text>

            {activeAddress ? (
              <View
                style={[
                  style.activeBanner,
                  {
                    flexDirection: rowDirection,
                    backgroundColor:
                      theme.theme === 'dark' ? '#1E3A5F' : '#E8F2FC',
                  },
                ]}>
                <Icon
                  type={AppIcons.Feather}
                  name="check-circle"
                  size={18}
                  color={Colors.PRIMARY}
                />
                <View style={style.activeBannerText}>
                  <Text
                    style={[style.activeLabel, {color: Colors.GREY, textAlign}]}>
                    {t('settings.blankScreenActiveAccount')}
                  </Text>
                  <Text
                    style={[
                      style.activeAddress,
                      {color: theme.text, textAlign, writingDirection: 'ltr'},
                    ]}
                    numberOfLines={1}>
                    {`A${Number(selectedWalletIndex) + 1} · ${shortAddr(activeAddress)}`}
                  </Text>
                </View>
              </View>
            ) : null}

            <Text style={[style.sectionLabel, {color: theme.text, textAlign}]}>
              {t('settings.blankScreenSelectAccount')}
            </Text>

            {!walletList?.length ? (
              <Text style={[style.emptyText, {textAlign}]}>
                {t('settings.blankScreenNoWallets')}
              </Text>
            ) : (
              walletList.map((wallet, index) => {
                const w0 = wallet?.[0];
                const evmEntry = getEvmWalletEntry(wallet);
                const addr = evmEntry?.walletaddress || w0?.walletaddress;
                const name =
                  w0?.walletName?.slice(0, 24) ||
                  `${t('walletHome.header.accountPrefix')} ${index + 1}`;
                const isSelected = index === selectedWalletIndex;
                const canConnect = Boolean(evmEntry?.privKey && addr);

                return (
                  <TouchableOpacity
                    key={`wc-wallet-${index}`}
                    onPress={() => onSelectWallet(index)}
                    activeOpacity={0.85}
                    style={[
                      style.walletRow,
                      {flexDirection: rowDirection},
                      isSelected && style.walletRowActive,
                      {
                        backgroundColor:
                          theme.theme === 'dark'
                            ? '#252B36'
                            : isSelected
                              ? '#E8F2FC'
                              : '#F9FAFB',
                        borderColor: isSelected
                          ? Colors.PRIMARY
                          : theme.theme === 'dark'
                            ? '#2D3440'
                            : '#E8ECF2',
                      },
                    ]}>
                    <View style={style.walletBadge}>
                      <Text style={style.walletBadgeText}>{`A${index + 1}`}</Text>
                    </View>
                    <View style={style.walletRowText}>
                      <Text
                        style={[style.walletName, {color: theme.text, textAlign}]}
                        numberOfLines={1}>
                        {name}
                      </Text>
                      <Text
                        style={[style.walletSub, {textAlign, writingDirection: 'ltr'}]}
                        numberOfLines={1}>
                        {w0?.walletType === 'SingleCoin'
                          ? t('walletHome.header.singleCoin')
                          : t('walletHome.header.multiCoin')}
                        {addr ? ` · ${shortAddr(addr)}` : ''}
                        {!canConnect
                          ? ` · ${t('settings.blankScreenNoEvm')}`
                          : ''}
                      </Text>
                    </View>
                    {isSelected ? (
                      <Icon
                        type={AppIcons.Feather}
                        name="check"
                        size={20}
                        color={Colors.PRIMARY}
                      />
                    ) : (
                      <Icon
                        type={AppIcons.Feather}
                        name={isRtl ? 'chevron-left' : 'chevron-right'}
                        size={20}
                        color={Colors.GREY}
                      />
                    )}
                  </TouchableOpacity>
                );
              })
            )}

            <AppButton
              borderRadius={12}
              marginTop={20}
              alignSelf="stretch"
              elevation={4}
              fontSize={14}
              height={48}
              fontColor={Colors.WHITE}
              fontFamily={Fonts.Bold}
              width="100%"
              lefticon
              icontype={AppIcons.Feather}
              icon="link"
              isize={18}
              iconcolor={Colors.WHITE}
              marginStartText={8}
              value={t('walletHome.header.connectWalletButton')}
              onPress={onConnectPress}
            />

            <AppButton
              borderRadius={12}
              marginTop={12}
              alignSelf="stretch"
              elevation={2}
              fontSize={14}
              height={48}
              fontColor={Colors.PRIMARY}
              fontFamily={Fonts.Bold}
              width="100%"
              disableGradient
              backgroundColor={Colors.CARDCOLOR}
              lefticon
              icontype={AppIcons.Feather}
              icon="camera"
              isize={18}
              iconcolor={Colors.PRIMARY}
              marginStartText={8}
              value={t('settings.blankScreenScanQr')}
              onPress={onConnectPress}
            />

            <AppButton
              borderRadius={12}
              marginTop={12}
              alignSelf="stretch"
              elevation={2}
              fontSize={14}
              height={48}
              fontColor={Colors.PRIMARY}
              fontFamily={Fonts.Bold}
              width="100%"
              disableGradient
              backgroundColor={Colors.CARDCOLOR}
              lefticon
              icontype={AppIcons.Feather}
              icon="plus"
              isize={18}
              iconcolor={Colors.PRIMARY}
              marginStartText={8}
              value={t('settings.blankScreenAddWallet')}
              onPress={onAddWallet}
            />
          </View>

          <Text style={[style.sessionsTitle, {color: theme.text, textAlign}]}>
            {t('walletConnect.connectedSessions')}
          </Text>
          <ConnectedSessions />
        </ScrollView>
      </SafeAreaView>
    </>
  );
};

export default BlankScreen;

const styles = theme =>
  StyleSheet.create({
    topInset: {
      flex: 0,
      backgroundColor: Colors.PRIMARY,
    },
    screen: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 32,
    },
    card: {
      borderRadius: 16,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.theme === 'dark' ? '#2D3440' : '#E8ECF2',
      elevation: 1,
      shadowColor: Colors.GREY,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    cardTitle: {
      fontFamily: Fonts.Bold,
      fontSize: 17,
    },
    cardDesc: {
      marginTop: 8,
      fontFamily: Fonts.Medium,
      fontSize: 14,
      lineHeight: 22,
      color: Colors.GREY,
    },
    activeBanner: {
      marginTop: 16,
      padding: 12,
      borderRadius: 12,
      alignItems: 'center',
    },
    activeBannerText: {
      flex: 1,
      marginStart: 10,
      marginEnd: 4,
    },
    activeLabel: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
    },
    activeAddress: {
      marginTop: 2,
      fontFamily: Fonts.Bold,
      fontSize: 14,
    },
    sectionLabel: {
      marginTop: 18,
      marginBottom: 10,
      fontFamily: Fonts.semiBold,
      fontSize: 14,
    },
    emptyText: {
      fontFamily: Fonts.Medium,
      fontSize: 14,
      color: Colors.GREY,
      lineHeight: 22,
    },
    walletRow: {
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 12,
      borderRadius: 12,
      borderWidth: 1,
      marginBottom: 8,
    },
    walletRowActive: {
      borderWidth: 1.5,
    },
    walletBadge: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: Colors.PRIMARY,
      alignItems: 'center',
      justifyContent: 'center',
    },
    walletBadgeText: {
      fontFamily: Fonts.Bold,
      fontSize: 12,
      color: Colors.WHITE,
    },
    walletRowText: {
      flex: 1,
      marginStart: 10,
      marginEnd: 8,
      minWidth: 0,
    },
    walletName: {
      fontFamily: Fonts.semiBold,
      fontSize: 14,
    },
    walletSub: {
      marginTop: 2,
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: Colors.GREY,
    },
    sessionsTitle: {
      marginTop: 20,
      marginBottom: 10,
      fontFamily: Fonts.semiBold,
      fontSize: 15,
    },
  });
