import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import {useDispatch, useSelector, useStore} from 'react-redux';
import {useFocusEffect} from '@react-navigation/native';
import {EventRegister} from 'react-native-event-listeners';
import Toast from 'react-native-simple-toast';
import {Colors} from '../../../Global/Theme/Colors';
import themeContext from '../../../Global/Theme/themeContext';
import {Fonts} from '../../../assets/Fonts/Fonts';
import AppMainHeader from '../../../Global/Components/AppMainHeader';
import AppButton from '../../../Global/Components/AppButton';
import AppTouchable from '../../../Global/Components/AppTouchable';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../localization/DirectionProvider';
import {
  activateWalletForConnect,
  getEvmWalletEntry,
} from '../../../Global/Helper/activateWalletForConnect';
import {resolveEvmConnectAddress} from '../../../Global/Helper/resolveEvmConnectAddress';
import {
  fetchWalletBalances,
  getEnabledWalletTokens,
} from '../../../Global/Helper/walletBalanceFetch';
import isEmpty from '../../../Global/Helper/isEmpty';

/** Must match WC_EVENTS in walletConnectFlow.js (avoid static WC import for Metro graph). */
const WC_EVENT = {
  SESSION_CONNECTED: 'wcSessionConnected',
  SESSION_FAILED: 'wcSessionFailed',
  SESSION_REJECTED: 'wcSessionRejected',
};

const shortAddr = addr => {
  if (!addr || typeof addr !== 'string') {
    return '';
  }
  return addr.length > 12 ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : addr;
};

const parseNum = v => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/** Estimated portfolio total in fiat (same idea as wallet home). */
const sumFiatFromTokens = tokens => {
  return (tokens || []).reduce((sum, item) => {
    const bal = !isEmpty(item?.accurateBal)
      ? parseNum(item.accurateBal)
      : parseNum(item?.balance);
    return sum + bal * parseNum(item?.fiatVal);
  }, 0);
};

function styleCardBorder(th) {
  return th.theme === 'dark' ? '#2D3848' : '#E5E7EB';
}

const buildStyles = th =>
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
      paddingTop: 16,
      paddingBottom: 32,
    },
    heroCard: {
      borderWidth: 1,
      borderRadius: 12,
      padding: 20,
      marginTop: 8,
    },
    heroHint: {
      fontFamily: Fonts.Medium,
      fontSize: 14,
      lineHeight: 21,
    },
    linkedCard: {
      borderWidth: 1,
      borderRadius: 12,
      padding: 16,
      alignItems: 'stretch',
    },
    linkedLabel: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      marginBottom: 6,
    },
    linkedAddress: {
      fontFamily: Fonts.semiBold,
      fontSize: 13,
      lineHeight: 20,
    },
    disconnectBtn: {
      marginTop: 14,
      alignSelf: 'center',
      paddingVertical: 8,
      paddingHorizontal: 12,
    },
    disconnectBtnText: {
      fontFamily: Fonts.semiBold,
      fontSize: 14,
      color: '#DC2626',
    },
    balanceSectionTitle: {
      fontFamily: Fonts.semiBold,
      fontSize: 15,
      marginTop: 22,
      marginBottom: 8,
    },
    balanceCard: {
      borderWidth: 1,
      borderRadius: 12,
      padding: 16,
      minHeight: 100,
    },
    totalLabel: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
    },
    totalValue: {
      fontFamily: Fonts.Bold,
      fontSize: 22,
      marginTop: 4,
    },
    noAssets: {
      marginTop: 12,
      fontFamily: Fonts.Medium,
      fontSize: 13,
      color: Colors.GREY,
    },
    assetRow: {
      marginTop: 12,
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    assetSym: {
      fontFamily: Fonts.semiBold,
      fontSize: 14,
      flex: 1,
      marginEnd: 8,
    },
    assetBal: {
      fontFamily: Fonts.Medium,
      fontSize: 13,
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.45)',
      justifyContent: 'center',
      paddingHorizontal: 24,
    },
    modalCard: {
      borderRadius: 14,
      padding: 18,
      maxHeight: '78%',
    },
    modalTitle: {
      fontFamily: Fonts.Bold,
      fontSize: 18,
    },
    modalSubtitle: {
      marginTop: 6,
      fontFamily: Fonts.Medium,
      fontSize: 13,
      color: Colors.GREY,
      lineHeight: 19,
    },
    modalSection: {
      marginTop: 16,
      fontFamily: Fonts.semiBold,
      fontSize: 13,
    },
    modalScroll: {
      maxHeight: 260,
      marginTop: 10,
    },
    modalEmpty: {
      fontFamily: Fonts.Medium,
      fontSize: 14,
      color: Colors.GREY,
      paddingVertical: 12,
    },
    pickRow: {
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 10,
      borderRadius: 10,
      borderWidth: 1,
      marginBottom: 8,
    },
    pickBadge: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: Colors.PRIMARY,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pickBadgeText: {
      fontFamily: Fonts.Bold,
      fontSize: 11,
      color: Colors.WHITE,
    },
    pickMid: {
      flex: 1,
      marginHorizontal: 10,
      minWidth: 0,
    },
    pickName: {
      fontFamily: Fonts.semiBold,
      fontSize: 14,
    },
    pickSub: {
      marginTop: 2,
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: Colors.GREY,
    },
    scanRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 12,
      paddingVertical: 12,
      borderRadius: 10,
      borderWidth: 1,
    },
    scanRowText: {
      fontFamily: Fonts.semiBold,
      fontSize: 14,
    },
    confirmBlock: {
      marginTop: 12,
    },
    confirmTitle: {
      fontFamily: Fonts.semiBold,
      fontSize: 15,
    },
    confirmAddr: {
      marginTop: 8,
      fontFamily: Fonts.Medium,
      fontSize: 13,
    },
    confirmActions: {
      marginTop: 18,
    },
    secondaryBtn: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: th.theme === 'dark' ? '#2D3848' : '#E5E7EB',
      alignItems: 'center',
      marginEnd: 8,
    },
    secondaryBtnText: {
      fontFamily: Fonts.semiBold,
      fontSize: 14,
    },
    primaryBtn: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 10,
      backgroundColor: Colors.PRIMARY,
      alignItems: 'center',
    },
    primaryBtnText: {
      fontFamily: Fonts.semiBold,
      fontSize: 14,
      color: Colors.WHITE,
    },
    successCard: {
      borderRadius: 14,
      padding: 22,
      alignSelf: 'stretch',
    },
    successIconWrap: {
      alignSelf: 'center',
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor:
        th.theme === 'dark' ? 'rgba(50, 128, 255, 0.15)' : '#E8F2FC',
      alignItems: 'center',
      justifyContent: 'center',
    },
    successTitle: {
      marginTop: 14,
      fontFamily: Fonts.Bold,
      fontSize: 18,
    },
    successBody: {
      marginTop: 8,
      fontFamily: Fonts.Medium,
      fontSize: 14,
      color: Colors.GREY,
      lineHeight: 21,
    },
    successOk: {
      marginTop: 18,
      paddingVertical: 12,
      borderRadius: 10,
      backgroundColor: Colors.PRIMARY,
      alignItems: 'center',
    },
    successOkText: {
      fontFamily: Fonts.semiBold,
      fontSize: 15,
      color: Colors.WHITE,
    },
  });

const ConnectOwnWallet = props => {
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {textAlign, rowDirection, isRtl} = useDirection();
  const dispatch = useDispatch();
  const store = useStore();
  const style = useMemo(() => buildStyles(theme), [theme]);

  const walletListRaw = useSelector(state => state.walletReducer.walletList);
  const walletList = useMemo(
    () => (Array.isArray(walletListRaw) ? walletListRaw : []),
    [walletListRaw],
  );
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const defaultCurrency = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );

  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  /** Pick step: null = list, number = confirm this wallet index */
  const [pickedIndex, setPickedIndex] = useState(null);
  /** Wallet index chosen in the modal list (used for WalletConnect scan path). */
  const [stagedWalletIndex, setStagedWalletIndex] = useState(0);
  const [connected, setConnected] = useState(null);
  const [balanceRows, setBalanceRows] = useState([]);
  const [balanceLoading, setBalanceLoading] = useState(false);

  const wcIntentRef = useRef(false);

  const fiatSymbol = defaultCurrency?.symbol || 'USD';

  const loadBalances = useCallback(
    async walletIndex => {
      const tokens = getEnabledWalletTokens(walletList, walletIndex);
      if (!tokens?.length) {
        setBalanceRows([]);
        return;
      }
      setBalanceLoading(true);
      try {
        const rows = await fetchWalletBalances(tokens, fiatSymbol, {
          forcePriceRefresh: true,
        });
        setBalanceRows(rows || []);
      } catch (e) {
        console.log(e, 'ConnectOwnWallet loadBalances');
        setBalanceRows([]);
      } finally {
        setBalanceLoading(false);
      }
    },
    [walletList, fiatSymbol],
  );

  useFocusEffect(
    useCallback(() => {
      if (connected?.walletIndex != null) {
        loadBalances(connected.walletIndex);
      }
    }, [connected?.walletIndex, loadBalances]),
  );

  const disconnectAllWalletConnect = useCallback(async () => {
    try {
      const HandleInit = await import(
        '../../Wallet/Pages/WalletConnect/Actions/HandleInitialization'
      );
      const wcProvider = HandleInit.provider;
      const dw = HandleInit.disconnectWallet;
      if (
        isEmpty(wcProvider) ||
        typeof wcProvider.getActiveSessions !== 'function'
      ) {
        return;
      }
      const active = Object.values(wcProvider.getActiveSessions() || {});
      for (let i = 0; i < active.length; i++) {
        const topic = active[i]?.topic;
        if (topic) {
          await dw(topic);
        }
      }
    } catch (e) {
      console.log(e, 'disconnectAllWalletConnect');
    }
  }, []);

  const onDisconnect = useCallback(async () => {
    if (connected?.mode === 'external') {
      await disconnectAllWalletConnect();
    }
    setConnected(null);
    setBalanceRows([]);
    wcIntentRef.current = false;
  }, [connected?.mode, disconnectAllWalletConnect]);

  useEffect(() => {
    const onConnected = () => {
      if (!wcIntentRef.current) {
        return;
      }
      wcIntentRef.current = false;
      const state = store.getState();
      const idx = state?.walletIndexReducer?.index ?? 0;
      const list = state?.walletReducer?.walletList || [];
      const address =
        global.walletAddressForConnectWallet ||
        resolveEvmConnectAddress(list, idx);
      if (!address) {
        Toast.show(t('walletConnect.noWalletAddress'));
        return;
      }
      setConnected({
        mode: 'external',
        address,
        walletIndex: idx,
      });
      setConnectModalOpen(false);
      setPickedIndex(null);
      setSuccessModalOpen(true);
    };

    const onFailed = () => {
      wcIntentRef.current = false;
    };

    const onRejected = () => {
      wcIntentRef.current = false;
    };

    const subOk = EventRegister.addEventListener(
      WC_EVENT.SESSION_CONNECTED,
      onConnected,
    );
    const subFail = EventRegister.addEventListener(
      WC_EVENT.SESSION_FAILED,
      onFailed,
    );
    const subRej = EventRegister.addEventListener(
      WC_EVENT.SESSION_REJECTED,
      onRejected,
    );

    return () => {
      EventRegister.removeEventListener(subOk);
      EventRegister.removeEventListener(subFail);
      EventRegister.removeEventListener(subRej);
    };
  }, [t, store]);

  const totalFiat = useMemo(
    () => sumFiatFromTokens(balanceRows),
    [balanceRows],
  );

  const topTokens = useMemo(() => {
    const copy = [...(balanceRows || [])];
    return copy
      .sort(
        (a, b) =>
          parseNum(b.balance) * parseNum(b.fiatVal) -
          parseNum(a.balance) * parseNum(a.fiatVal),
      )
      .slice(0, 8);
  }, [balanceRows]);

  const openConnectFlow = () => {
    setPickedIndex(null);
    setStagedWalletIndex(selectedWalletIndex);
    setConnectModalOpen(true);
  };

  const closeConnectModal = () => {
    setConnectModalOpen(false);
    setPickedIndex(null);
  };

  const onWalletRowPress = index => {
    const entry = getEvmWalletEntry(walletList?.[index]);
    const addr = entry?.walletaddress;
    if (!entry?.privKey || !addr) {
      Toast.show(t('settings.blankScreenSelectFirst'));
      return;
    }
    setStagedWalletIndex(index);
  };

  const goToApproveStep = () => {
    const entry = getEvmWalletEntry(walletList?.[stagedWalletIndex]);
    const addr = entry?.walletaddress;
    if (!walletList?.length || !entry?.privKey || !addr) {
      Toast.show(t('settings.blankScreenSelectFirst'));
      return;
    }
    setPickedIndex(stagedWalletIndex);
  };

  const onApproveInternalConnect = () => {
    if (pickedIndex == null) {
      return;
    }
    const {ok, address} = activateWalletForConnect(
      walletList,
      pickedIndex,
      dispatch,
    );
    if (!ok || !address) {
      Toast.show(t('settings.blankScreenSelectFirst'));
      return;
    }
    setConnected({
      mode: 'internal',
      address,
      walletIndex: pickedIndex,
    });
    closeConnectModal();
    setSuccessModalOpen(true);
  };

  const onScanWalletConnect = () => {
    if (!walletList?.length) {
      Toast.show(t('settings.blankScreenNoWallets'));
      return;
    }
    const idx =
      stagedWalletIndex != null ? stagedWalletIndex : selectedWalletIndex;
    const {ok, address} = activateWalletForConnect(walletList, idx, dispatch);
    if (!ok || !address) {
      Toast.show(t('settings.blankScreenSelectFirst'));
      return;
    }
    wcIntentRef.current = true;
    closeConnectModal();
    props.navigation.navigate('AppScanner', {mode: 'walletConnect'});
  };

  const copyAddress = () => {
    if (!connected?.address) {
      return;
    }
    Clipboard.setString(connected.address);
    Toast.show(t('settings.connectHub.copyToast'));
  };

  const renderConnectModal = () => (
    <Modal
      visible={connectModalOpen}
      transparent
      animationType="fade"
      onRequestClose={closeConnectModal}>
      <Pressable style={style.modalBackdrop} onPress={closeConnectModal}>
        <Pressable
          style={[style.modalCard, {backgroundColor: theme.PrimaryCardColor}]}
          onPress={e => e.stopPropagation()}>
          <Text style={[style.modalTitle, {color: theme.text, textAlign}]}>
            {t('settings.connectHub.modalTitle')}
          </Text>
          <Text style={[style.modalSubtitle, {textAlign}]}>
            {t('settings.connectHub.modalSubtitle')}
          </Text>

          {pickedIndex == null ? (
            <>
              <Text
                style={[style.modalSection, {color: theme.text, textAlign}]}>
                {t('settings.connectHub.yourWallets')}
              </Text>
              <ScrollView
                style={style.modalScroll}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled">
                {!walletList?.length ? (
                  <Text style={[style.modalEmpty, {textAlign}]}>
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
                    const canUse = Boolean(evmEntry?.privKey && addr);

                    const isStaged = stagedWalletIndex === index;

                    return (
                      <AppTouchable
                        key={`pick-${index}`}
                        style={[
                          style.pickRow,
                          {flexDirection: rowDirection, overflow: 'hidden'},
                          {
                            borderColor: isStaged
                              ? Colors.PRIMARY
                              : theme.theme === 'dark'
                              ? '#2D3848'
                              : '#E5E7EB',
                            borderWidth: isStaged ? 1.5 : 1,
                          },
                        ]}
                        onPress={() => onWalletRowPress(index)}>
                        <View style={style.pickBadge}>
                          <Text style={style.pickBadgeText}>{index + 1}</Text>
                        </View>
                        <View style={style.pickMid}>
                          <Text
                            style={[
                              style.pickName,
                              {color: theme.text, textAlign},
                            ]}
                            numberOfLines={1}>
                            {name}
                          </Text>
                          <Text
                            style={[
                              style.pickSub,
                              {textAlign, writingDirection: 'ltr'},
                            ]}
                            numberOfLines={1}>
                            {addr ? shortAddr(addr) : '—'}
                            {!canUse
                              ? ` · ${t('settings.blankScreenNoEvm')}`
                              : ''}
                          </Text>
                        </View>
                        <Icon
                          type={AppIcons.Feather}
                          name={isRtl ? 'chevron-left' : 'chevron-right'}
                          size={18}
                          color={Colors.GREY}
                        />
                      </AppTouchable>
                    );
                  })
                )}
              </ScrollView>

              <AppButton
                borderRadius={10}
                marginTop={12}
                alignSelf="stretch"
                elevation={0}
                fontSize={14}
                height={46}
                fontColor={Colors.WHITE}
                fontFamily={Fonts.semiBold}
                width="100%"
                value={t('settings.connectHub.proceedToApprove')}
                onPress={goToApproveStep}
              />

              <TouchableOpacity
                style={[
                  style.scanRow,
                  {borderColor: theme.theme === 'dark' ? '#2D3848' : '#E5E7EB'},
                ]}
                onPress={onScanWalletConnect}
                activeOpacity={0.85}>
                <Icon
                  type={AppIcons.Feather}
                  name="maximize"
                  size={18}
                  color={Colors.PRIMARY}
                  style={{marginEnd: 8}}
                />
                <Text style={[style.scanRowText, {color: Colors.PRIMARY}]}>
                  {t('settings.connectHub.scanWalletConnect')}
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={style.confirmBlock}>
              <Text
                style={[style.confirmTitle, {color: theme.text, textAlign}]}>
                {t('settings.connectHub.confirmTitle')}
              </Text>
              <Text
                style={[
                  style.confirmAddr,
                  {color: Colors.GREY, textAlign, writingDirection: 'ltr'},
                ]}
                numberOfLines={1}>
                {resolveEvmConnectAddress(walletList, pickedIndex) || '—'}
              </Text>
              <View
                style={[style.confirmActions, {flexDirection: rowDirection}]}>
                <TouchableOpacity
                  style={style.secondaryBtn}
                  onPress={() => {
                    setPickedIndex(null);
                  }}>
                  <Text style={[style.secondaryBtnText, {color: theme.text}]}>
                    {t('settings.connectHub.back')}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={style.primaryBtn}
                  onPress={onApproveInternalConnect}>
                  <Text style={style.primaryBtnText}>
                    {t('settings.connectHub.confirmCta')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );

  const renderSuccessModal = () => (
    <Modal
      visible={successModalOpen}
      transparent
      animationType="fade"
      onRequestClose={() => setSuccessModalOpen(false)}>
      <Pressable
        style={style.modalBackdrop}
        onPress={() => setSuccessModalOpen(false)}>
        <Pressable
          style={[style.successCard, {backgroundColor: theme.PrimaryCardColor}]}
          onPress={e => e.stopPropagation()}>
          <View style={style.successIconWrap}>
            <Icon
              type={AppIcons.Feather}
              name="check"
              size={28}
              color={Colors.PRIMARY}
            />
          </View>
          <Text style={[style.successTitle, {color: theme.text, textAlign}]}>
            {t('settings.connectHub.successTitle')}
          </Text>
          <Text style={[style.successBody, {textAlign}]}>
            {t('settings.connectHub.successBody')}
          </Text>
          <TouchableOpacity
            style={style.successOk}
            onPress={() => setSuccessModalOpen(false)}>
            <Text style={style.successOkText}>{t('common.ok')}</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );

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
          {!connected ? (
            <View
              style={[style.heroCard, {borderColor: styleCardBorder(theme)}]}>
              <Text style={[style.heroHint, {color: Colors.GREY, textAlign}]}>
                {t('settings.connectHub.heroHint')}
              </Text>
              <AppButton
                borderRadius={10}
                marginTop={16}
                alignSelf="stretch"
                elevation={0}
                fontSize={15}
                height={48}
                fontColor={Colors.WHITE}
                fontFamily={Fonts.semiBold}
                width="100%"
                value={t('settings.connectHub.connectCta')}
                onPress={openConnectFlow}
              />
            </View>
          ) : (
            <>
              <View
                style={[
                  style.linkedCard,
                  {borderColor: styleCardBorder(theme)},
                ]}>
                <Text
                  style={[style.linkedLabel, {color: Colors.GREY, textAlign}]}>
                  {t('settings.connectHub.addressLabel')}
                </Text>
                <TouchableOpacity onPress={copyAddress} activeOpacity={0.8}>
                  <Text
                    style={[
                      style.linkedAddress,
                      {
                        color: theme.text,
                        writingDirection: 'ltr',
                        textAlign: 'center',
                      },
                    ]}
                    numberOfLines={2}>
                    {connected.address}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={style.disconnectBtn}
                  onPress={onDisconnect}>
                  <Text style={style.disconnectBtnText}>
                    {t('settings.connectHub.disconnect')}
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={[style.balanceSectionTitle, {color: theme.text}]}>
                {t('settings.connectHub.assetsTitle')}
              </Text>
              <View
                style={[
                  style.balanceCard,
                  {borderColor: styleCardBorder(theme)},
                ]}>
                {balanceLoading ? (
                  <ActivityIndicator color={Colors.PRIMARY} />
                ) : (
                  <>
                    <Text
                      style={[
                        style.totalLabel,
                        {color: Colors.GREY, textAlign},
                      ]}>
                      {t('settings.connectHub.totalLabel')}
                    </Text>
                    <Text
                      style={[
                        style.totalValue,
                        {color: theme.text, textAlign},
                      ]}>
                      {`${fiatSymbol} ${totalFiat.toFixed(2)}`}
                    </Text>
                    {!topTokens.length ? (
                      <Text style={[style.noAssets, {textAlign}]}>
                        {t('settings.connectHub.noAssets')}
                      </Text>
                    ) : (
                      topTokens.map(item => {
                        const bal = !isEmpty(item?.accurateBal)
                          ? String(item.accurateBal)
                          : String(item?.balance ?? '0');
                        const sym = item?.currencySymbol || '';
                        return (
                          <View
                            key={String(item?._id ?? sym + bal)}
                            style={[
                              style.assetRow,
                              {flexDirection: rowDirection},
                            ]}>
                            <Text
                              style={[style.assetSym, {color: theme.text}]}
                              numberOfLines={1}>
                              {sym}
                            </Text>
                            <Text
                              style={[
                                style.assetBal,
                                {color: Colors.GREY, writingDirection: 'ltr'},
                              ]}
                              numberOfLines={1}>
                              {bal}
                            </Text>
                          </View>
                        );
                      })
                    )}
                  </>
                )}
              </View>
            </>
          )}
        </ScrollView>
        {renderConnectModal()}
        {renderSuccessModal()}
      </SafeAreaView>
    </>
  );
};

export default ConnectOwnWallet;
