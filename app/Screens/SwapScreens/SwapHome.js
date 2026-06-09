import React, {useContext, useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
} from 'react-native';
import {Fonts} from '../../assets/Fonts/Fonts';
import {Images} from '../../assets/Images/Images';
import themeContext from '../../Global/Theme/themeContext';
import {Colors} from '../../Global/Theme/Colors';
import {useDispatch, useSelector} from 'react-redux';
import {useFocusEffect} from '@react-navigation/native';
import isEmpty from '../../Global/Helper/isEmpty';
import AppMainHeader from '../../Global/Components/AppMainHeader';
import Icon, {AppIcons} from '../../Global/Components/AppIcons';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../localization/DirectionProvider';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import {getTabBarClearance} from '../../Navigations/BottomTab/tabBarLayout';
import {useIsBottomTabScreen} from '../../Navigations/BottomTab/useIsBottomTabScreen';
import {
  SCREEN_CONTENT_TOP_PADDING,
  SCREEN_HORIZONTAL_PADDING,
} from '../../Global/Theme/screenLayout';
import {getAdminFeeApi} from '../../api/Actions';
import {
  setActiveBnbSwapNetwork,
  isBnbSwapNetworkKey,
  BNB_SWAP_NETWORK_KEYS,
} from '../../config/Swap/bnbSwapConfig';
import {
  getRangoSwapNetworks,
  getSwapNetworkChainId,
} from '../../config/Swap/swapWalletNetworks';
import SwapRango from './SwapRango';
import {rangoVerifyApiKey} from '../../api/rangoActions';
import {isRangoDocsTestKey} from '../../config/Swap/rangoConfig';
import {setSwapNetworksCache} from '../../Redux/Actions/appCacheAction';
import {buildWalletCacheKey} from '../../Global/Helper/appCacheHelpers';
import {getWalletTokensFingerprint} from '../../Global/Helper/walletBalanceFetch';

const INPUT_BG = '#F3F5F9';
const RANGO_SWAP_NETWORKS = ['ETH', BNB_SWAP_NETWORK_KEYS.MAINNET];
const SwapHome = () => {
  const dispatch = useDispatch();
  const {t} = useTranslation();
  const {rowDirection, textAlign} = useDirection();
  const insets = useSafeAreaInsets();
  const isInBottomTab = useIsBottomTabScreen();
  const scrollBottomPadding = isInBottomTab
    ? getTabBarClearance(insets)
    : insets.bottom + 24;
  const contentTopPadding = isInBottomTab ? 0 : SCREEN_CONTENT_TOP_PADDING;
  const theme = useContext(themeContext);
  const isDark = theme.theme === 'dark';
  const [networkName, setNetworkName] = useState('');
  const [networkLists, setnetworkLists] = useState([]);
  const [walletDetails, setWalletDetails] = useState([]);
  const [loader, setLoader] = useState(false);
  const [isModalVisible3, setModalVisible3] = useState(false);
  const [adminFeeData, setAdminFeeDetails] = useState({
    feePer: '',
    adminAddress: '',
    chainId: '',
  });
  const [percentDecimailRetrict, setPercentDecimailRetrict] = useState(false);
  const [rangoKeyError, setRangoKeyError] = useState('');
  const [networkPickerVisible, setNetworkPickerVisible] = useState(false);

  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const swapCache = useSelector(state => state.appCacheReducer.swap);

  const inputBg = isDark ? theme.cardBackground || '#252F45' : INPUT_BG;
  const styles = createStyles(theme, isDark, textAlign, rowDirection);

  const getNetworkLabel = useCallback(
    key => {
      if (key === 'ETH') {
        return t('swapScreen.networkEth');
      }
      if (key === BNB_SWAP_NETWORK_KEYS.MAINNET) {
        return t('swapScreen.networkBnbMainnet');
      }
      return key;
    },
    [t],
  );

  const toggleModal3 = param => {
    if (!isEmpty(param) && param === 'Close') {
      setModalVisible3(false);
    } else {
      setModalVisible3(true);
    }
  };

  const getAdminFee = async () => {
    try {
      const chainId = getSwapNetworkChainId(networkName);
      if (!chainId) {
        return;
      }
      const {data, status} = await getAdminFeeApi(chainId);
      if (status && !isEmpty(data)) {
        setAdminFeeDetails({
          feePer: data?.fee,
          adminAddress: data?.address,
          chainId,
        });
      }
    } catch (e) {
      console.log(e, 'err on getAdminFee');
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (!isEmpty(walletList)) {
        setWalletDetails(walletList[selectedWalletIndex] || []);
      }
    }, [selectedWalletIndex, walletList]),
  );

  useEffect(() => {
    if (!walletDetails?.length) {
      setnetworkLists([]);
      setNetworkName('');
      return;
    }

    const walletKey = buildWalletCacheKey(
      selectedWalletIndex,
      getWalletTokensFingerprint(walletDetails, selectedWalletIndex),
    );

    // Restore from Redux so tab switches feel instant.
    if (
      swapCache.walletKey === walletKey &&
      swapCache.networks?.length > 0
    ) {
      setnetworkLists(swapCache.networks);
      const restored =
        swapCache.selectedNetwork &&
        swapCache.networks.includes(swapCache.selectedNetwork)
          ? swapCache.selectedNetwork
          : swapCache.networks[0];
      setNetworkName(restored);
      if (isBnbSwapNetworkKey(restored)) {
        setActiveBnbSwapNetwork(restored);
      }
      return;
    }

    let cancelled = false;
    (async () => {
      const {networks} = await getRangoSwapNetworks(walletDetails);
      const ethBnbNetworks = networks.filter(n =>
        RANGO_SWAP_NETWORKS.includes(n),
      );
      if (cancelled) {
        return;
      }
      setnetworkLists(ethBnbNetworks);
      if (!ethBnbNetworks.length) {
        setNetworkName('');
        return;
      }
      const nextNetwork =
        networkName && ethBnbNetworks.includes(networkName)
          ? networkName
          : ethBnbNetworks[0];
      setNetworkName(nextNetwork);
      if (isBnbSwapNetworkKey(nextNetwork)) {
        setActiveBnbSwapNetwork(nextNetwork);
      }
      dispatch(
        setSwapNetworksCache({
          walletKey,
          networks: ethBnbNetworks,
          selectedNetwork: nextNetwork,
        }),
      );
    })();

    return () => {
      cancelled = true;
    };
  }, [walletDetails, selectedWalletIndex, swapCache.walletKey]);

  useEffect(() => {
    if (!networkName || !networkLists.length) {
      return;
    }
    const walletKey = buildWalletCacheKey(
      selectedWalletIndex,
      getWalletTokensFingerprint(walletDetails, selectedWalletIndex),
    );
    if (swapCache.walletKey === walletKey) {
      dispatch(
        setSwapNetworksCache({
          walletKey,
          networks: networkLists,
          selectedNetwork: networkName,
        }),
      );
    }
  }, [networkName, networkLists, selectedWalletIndex, walletDetails]);

  useEffect(() => {
    if (networkName && isBnbSwapNetworkKey(networkName)) {
      setActiveBnbSwapNetwork(networkName);
    }
    if (networkName) {
      getAdminFee();
    }
  }, [networkName]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const check = await rangoVerifyApiKey();
      if (cancelled) {
        return;
      }
      if (!check.status) {
        setRangoKeyError(check.msg || '');
      } else if (isRangoDocsTestKey()) {
        setRangoKeyError(t('swapScreen.rangoTestKeyWarning'));
      } else {
        setRangoKeyError('');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [t]);

  const getNetworkLogo = key =>
    key === 'ETH' ? Images.ethLogo : Images.bscLogo;

  const networkLogo = getNetworkLogo(networkName);

  const selectNetwork = item => {
    setNetworkName(item);
    if (isBnbSwapNetworkKey(item)) {
      setActiveBnbSwapNetwork(item);
    }
    setNetworkPickerVisible(false);
    toggleModal3('Close');
    setPercentDecimailRetrict(false);
  };

  const networkBar = (
    <View style={[styles.networkCard, {backgroundColor: inputBg}]}>
      {networkLists.length > 0 ? (
        <TouchableOpacity
          style={styles.networkSelect}
          onPress={() => setNetworkPickerVisible(true)}
          activeOpacity={0.85}>
          <View style={styles.networkIconWrap}>
            <Image style={styles.networkLogo} source={networkLogo} />
          </View>
          <View style={styles.networkInfo}>
            <Text style={styles.networkLabel}>{t('swapScreen.network')}</Text>
            <Text
              style={[styles.networkName, {color: theme.text}]}
              numberOfLines={2}>
              {getNetworkLabel(networkName) || '—'}
            </Text>
          </View>
          <Icon
            type={AppIcons.Feather}
            name="chevron-down"
            size={20}
            color={Colors.PRIMARY}
          />
        </TouchableOpacity>
      ) : (
        <View style={styles.networkSelect}>
          <View style={styles.networkIconWrap}>
            <Image style={styles.networkLogo} source={networkLogo} />
          </View>
          <View style={styles.networkInfo}>
            <Text style={styles.networkLabel}>{t('swapScreen.network')}</Text>
            <Text style={[styles.networkName, {color: theme.text}]}>—</Text>
          </View>
        </View>
      )}

      <TouchableOpacity
        onPress={() => toggleModal3()}
        style={styles.settingsBtn}
        activeOpacity={0.85}>
        <Image
          style={styles.settingsIcon}
          source={
            theme.theme === 'dark'
              ? Images.DarkSwapsetting
              : Images.Swapsetting
          }
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.safeArea, {backgroundColor: theme.background}]}
      edges={['left', 'right']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: contentTopPadding,
            paddingHorizontal: SCREEN_HORIZONTAL_PADDING,
            paddingBottom: scrollBottomPadding,
          },
        ]}
        style={styles.scrollView}>
        <AppMainHeader
          name={t('swapScreen.title')}
          leftImage={isInBottomTab ? undefined : 'backMain'}
          embedded
        />

        {networkBar}

        {rangoKeyError ? (
          <View style={styles.keyWarn}>
            <Text style={styles.keyWarnText}>{rangoKeyError}</Text>
          </View>
        ) : null}

        {networkLists.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Icon
              type={AppIcons.Feather}
              name="layers"
              size={40}
              color={Colors.GREY}
            />
            <Text style={styles.emptyText}>{t('swapScreen.noRangoNetwork')}</Text>
          </View>
        ) : (
          <SwapRango
            networkName={networkName}
            setLoader={setLoader}
            loader={loader}
            adminFeeData={adminFeeData}
            isModalVisible3={isModalVisible3}
            setModalVisible3={setModalVisible3}
            percentDecimailRetrict={percentDecimailRetrict}
            setPercentDecimailRetrict={setPercentDecimailRetrict}
            footerBottomPadding={isInBottomTab ? 8 : 0}
          />
        )}
      </ScrollView>

      <Modal
        visible={networkPickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setNetworkPickerVisible(false)}>
        <Pressable
          style={styles.pickerOverlay}
          onPress={() => setNetworkPickerVisible(false)}>
          <Pressable
            style={[
              styles.pickerSheet,
              {
                backgroundColor: isDark ? '#1A2235' : Colors.WHITE,
                paddingBottom: Math.max(insets.bottom, 16) + 12,
              },
            ]}
            onPress={e => e.stopPropagation()}>
            <View style={styles.pickerHandle} />
            <Text style={[styles.pickerTitle, {color: theme.text}]}>
              {t('swapScreen.network')}
            </Text>
            {networkLists.map(item => {
              const selected = item === networkName;
              return (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.pickerRow,
                    selected && styles.pickerRowSelected,
                  ]}
                  onPress={() => selectNetwork(item)}
                  activeOpacity={0.85}>
                  <Image
                    style={styles.pickerLogo}
                    source={getNetworkLogo(item)}
                  />
                  <Text
                    style={[
                      styles.pickerRowText,
                      {color: theme.text},
                      selected && styles.pickerRowTextSelected,
                    ]}>
                    {getNetworkLabel(item)}
                  </Text>
                  {selected ? (
                    <Icon
                      type={AppIcons.Feather}
                      name="check"
                      size={20}
                      color={Colors.PRIMARY}
                    />
                  ) : (
                    <View style={styles.pickerCheckPlaceholder} />
                  )}
                </TouchableOpacity>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
};

function createStyles(theme, isDark, textAlign, rowDirection) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
    },
    keyWarn: {
      marginTop: 4,
      marginBottom: 8,
      padding: 12,
      borderRadius: 12,
      backgroundColor: isDark ? '#3D2E12' : '#FFF4E5',
      borderWidth: 1,
      borderColor: isDark ? '#5C4A1A' : '#FFE0B2',
    },
    keyWarnText: {
      fontFamily: Fonts.Regular,
      fontSize: 12,
      lineHeight: 18,
      color: isDark ? '#FCD34D' : '#7A4F01',
      textAlign,
    },
    networkCard: {
      flexDirection: rowDirection,
      alignItems: 'center',
      marginTop: 10,
      borderRadius: 18,
      paddingVertical: 12,
      paddingHorizontal: 12,
      marginBottom: 10,
      zIndex: 10,
      elevation: 2,
    },
    networkSelect: {
      flex: 1,
      flexDirection: rowDirection,
      alignItems: 'center',
      minWidth: 0,
    },
    networkIconWrap: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: isDark ? '#1A2235' : Colors.WHITE,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: rowDirection === 'row' ? 12 : 0,
      marginLeft: rowDirection === 'row-reverse' ? 12 : 0,
    },
    networkLogo: {
      width: 28,
      height: 28,
    },
    networkInfo: {
      flex: 1,
      minWidth: 0,
      marginRight: rowDirection === 'row' ? 8 : 0,
      marginLeft: rowDirection === 'row-reverse' ? 8 : 0,
    },
    networkLabel: {
      fontFamily: Fonts.Medium,
      fontSize: 11,
      color: Colors.GREY,
      textAlign,
    },
    networkName: {
      fontFamily: Fonts.Bold,
      fontSize: 15,
      marginTop: 2,
      textAlign,
    },
    settingsBtn: {
      padding: 4,
      marginLeft: rowDirection === 'row' ? 4 : 0,
      marginRight: rowDirection === 'row-reverse' ? 4 : 0,
    },
    pickerOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.45)',
      justifyContent: 'flex-end',
    },
    pickerSheet: {
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingHorizontal: 20,
      paddingTop: 12,
    },
    pickerHandle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: Colors.LIGHTGREY,
      alignSelf: 'center',
      marginBottom: 16,
    },
    pickerTitle: {
      fontFamily: Fonts.Bold,
      fontSize: 17,
      marginBottom: 12,
      textAlign,
    },
    pickerRow: {
      flexDirection: rowDirection,
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 12,
      borderRadius: 12,
      marginBottom: 8,
    },
    pickerRowSelected: {
      backgroundColor: Colors.CARDCOLOR,
    },
    pickerLogo: {
      width: 32,
      height: 32,
      marginRight: rowDirection === 'row' ? 12 : 0,
      marginLeft: rowDirection === 'row-reverse' ? 12 : 0,
    },
    pickerRowText: {
      flex: 1,
      fontFamily: Fonts.Medium,
      fontSize: 15,
    },
    pickerRowTextSelected: {
      fontFamily: Fonts.Bold,
      color: Colors.PRIMARY,
    },
    pickerCheckPlaceholder: {
      width: 20,
    },
    settingsIcon: {
      width: 30,
      height: 30,
      borderRadius: 15,
    },
    emptyWrap: {
      padding: 48,
      alignItems: 'center',
      gap: 16,
    },
    emptyText: {
      fontFamily: Fonts.Regular,
      color: Colors.GREY,
      textAlign: 'center',
      fontSize: 14,
      lineHeight: 22,
    },
  });
}

export default SwapHome;
