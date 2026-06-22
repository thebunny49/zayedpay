import React, {useContext, useState, useEffect, useRef, useMemo} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  AppState,
  BackHandler,
  StatusBar,
  Animated,
  Image,
  TouchableWithoutFeedback,
  RefreshControl,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Colors} from '../../../Global/Theme/Colors';
import themeContext from '../../../Global/Theme/themeContext';
import Search from '../../../Global/Components/Search';
import {useFocusEffect} from '@react-navigation/native';
//redux
import {useDispatch, useSelector} from 'react-redux';
import {selectedCurrencyList} from '../../../Redux/Actions/selectedcurrencyListAction';
import isEmpty from '../../../Global/Helper/isEmpty';
import BackgroundTimer from 'react-native-background-timer';
import HomeHeader from '../Components/HomeHeader';
//component
import HomeCurrencyList from '../Components/HomeCurrencyList';
import AppTouchable from '../../../Global/Components/AppTouchable';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
//utils
import {Fonts} from '../../../assets/Fonts/Fonts';
import {
  addWallet,
  setTransactionStatus,
  setWalletIndex,
} from '../../../Redux/Actions/walletDetailsAction';
import AppModel from '../../../Global/Components/AppModel';
import {Images} from '../../../assets/Images/Images';
import {DappListApi, DappcategoryApi} from '../../../api/Actions';
import {
  clearFiatPriceCache,
  fetchWalletBalances,
  getEnabledWalletTokens,
  getWalletTokensFingerprint,
  isWalletListCacheValid,
  parseTokenFiatPrice,
  prefetchAdminFundList,
} from '../../../Global/Helper/walletBalanceFetch';
import {prefetchWalletActivityIfNeeded} from '../../../Global/Helper/walletActivityFetch';
import {
  findFirstVisibleWalletIndex,
  isWalletHidden,
  isWalletLocked,
} from '../../../Global/Helper/walletVisibilityHelpers';
import Toast from 'react-native-simple-toast';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import LinearGradient from 'react-native-linear-gradient';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../localization/DirectionProvider';
import {dappWeb} from '../../../Redux/Actions/dappWebAction';
import DappIcon from '../../../Global/Components/DappIcon';

let intervalId;
const getTabBarClearance = insets => 100 + (insets?.bottom || 0);

const WalletHome = props => {
  const insets = useSafeAreaInsets();
  const {t} = useTranslation();
  const {
    rowDirection,
    textAlign: rtlTextAlign,
    writingDirection,
  } = useDirection();
  const tabGradientStart = {x: 0, y: 0.5};
  const tabGradientEnd = {x: 1, y: 0.5};
  const tabList = [
    {id: 0, name: t('walletHome.tabs.tokens')},
    {id: 1, name: t('walletHome.tabs.dapps')},
  ];
  //redux
  const dispatch = useDispatch();

  const walletDetails = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const selectedWallet = useSelector(
    state => state.selectedCurrencyListReducer.selectedList,
  );
  const defaultCurrencyRedux = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );
  const passcodeStatus = useSelector(state => state.passcodeReducer.passcode);
  const biometricStatus = useSelector(
    state => state.biometricReducer.biometricStatus,
  );
  const successTransactionDetails = useSelector(
    state => state.successTransactionReducer.datas,
  );
  const walletDetailsFromRedux = useSelector(
    state => state.walletDetailReducer.currencyList,
  );
  const activityCache = useSelector(
    state => state.appCacheReducer.walletActivity,
  );
  //theme config
  const theme = useContext(themeContext);
  //for handling app state
  useEffect(() => {
    setTabIndex({
      index: 0,
      label: t('walletHome.tabs.tokens'),
    });
    prefetchAdminFundList();

    const subscription = AppState.addEventListener('change', nextAppState => {
      _handleAppStateChange(nextAppState);
    });

    return () => {
      subscription.remove();
    };
  }, [passcodeStatus, biometricStatus]);

  const _handleAppStateChange = async nextAppState => {
    if (nextAppState === 'background') {
      if (biometricStatus) {
        intervalId = BackgroundTimer.setTimeout(() => {
          props.navigation.push('BiometricScreen');
        }, 30000);
      } else if (passcodeStatus?.length == 6 && !biometricStatus) {
        intervalId = BackgroundTimer.setTimeout(() => {
          props.navigation.push('EnterPasscode');
        }, 30000);
      }
    } else {
      BackgroundTimer.clearTimeout(intervalId);
    }
  };

  //used states
  const [modalVisible, setModalVisible] = useState(false);

  const [defaultCurrency, setDefaultCurrency] = useState('');
  const [refreshing, setRefreshing] = React.useState(false);
  const [loader, setLoader] = useState(false);
  const [convertBal, setConvertBal] = useState(0);
  const [isHeader, setHeader] = useState(true);
  const [SelectBTN, setSelectBTN] = useState(0);
  const [homeDapps, setHomeDapps] = useState([]);
  const [tabIndex, setTabIndex] = useState({
    index: 0,
    label: '',
  });

  const parseNumericValue = value => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const enabledTokensFingerprint = useMemo(
    () => getWalletTokensFingerprint(walletDetails, selectedWalletIndex),
    [walletDetails, selectedWalletIndex],
  );

  const fetchInFlightRef = useRef(null);
  const lastTokensFingerprintRef = useRef('');

  useFocusEffect(
    React.useCallback(() => {
      if (
        !isEmpty(successTransactionDetails?.hash) ||
        !isEmpty(successTransactionDetails?.msg)
      ) {
        setModalVisible(true);
      }

      if (!isEmpty(selectedWallet) && selectedWallet?.length != 0) {
        getFiatBalance(selectedWallet);
      }

      return () => {};
    }, [successTransactionDetails, selectedWallet]),
  );
  useFocusEffect(
    React.useCallback(() => {
      setTabIndex({
        index: 0,
        label: t('walletHome.tabs.tokens'),
      });
      if (!isEmpty(defaultCurrency) && !isEmpty(walletDetails)) {
        const tokenSetChanged =
          lastTokensFingerprintRef.current !== enabledTokensFingerprint;
        lastTokensFingerprintRef.current = enabledTokensFingerprint;
        const afterTransaction =
          !isEmpty(successTransactionDetails?.hash) ||
          !isEmpty(successTransactionDetails?.msg);
        getWalletData({
          forcePriceRefresh: tokenSetChanged || afterTransaction,
          showLoader: false,
        });
      }
      return () => {};
    }, [
      defaultCurrency,
      selectedWalletIndex,
      enabledTokensFingerprint,
      successTransactionDetails,
    ]),
  );

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        if (tabIndex?.index == 0) {
          BackHandler.exitApp();
          return true;
        } else if (tabIndex?.index == 1) {
          setTabIndex({
            index: 0,
            label: t('walletHome.tabs.tokens'),
          });
          return true;
        } else if (tabIndex?.index == 2) {
          setTabIndex({
            index: 1,
            label: t('walletHome.tabs.dapps'),
          });
          return true;
        }
      };
      // Add Event Listener for hardwareBackPress
      BackHandler.addEventListener('hardwareBackPress', onBackPress);
      getDefaultCurrency();
      setSelectBTN(0);
      return () => {
        // Once the Screen gets blur Remove Event Listener
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, [tabIndex?.index]),
  );

  useFocusEffect(
    React.useCallback(() => {
      fetchHomeDapps();
      return () => {};
    }, []),
  );

  // Stale-while-revalidate: show Redux cache immediately, refresh in background.
  const getWalletData = async ({forcePriceRefresh = false, showLoader} = {}) => {
    const filteredDisabledData = getEnabledWalletTokens(
      walletDetails,
      selectedWalletIndex,
    );
    const hasCachedList =
      !isEmpty(selectedWallet) &&
      selectedWallet?.length > 0 &&
      isWalletListCacheValid(selectedWallet, enabledTokensFingerprint);
    const shouldShowLoader = showLoader ?? !hasCachedList;

    if (shouldShowLoader) {
      setLoader(true);
    }

    if (!hasCachedList && filteredDisabledData.length > 0) {
      dispatch(selectedCurrencyList(filteredDisabledData));
    }

    const runFetch = async () => {
      try {
        const res = await fetchWalletBalances(
          filteredDisabledData,
          defaultCurrencyRedux?.symbol,
          {
            forcePriceRefresh,
            onPartialUpdate: partial => {
              global.homeListLoader = false;
              dispatch(selectedCurrencyList(partial));
              if (shouldShowLoader) {
                setLoader(false);
              }
              if (!shouldShowLoader) {
                // Pull-to-refresh spinner should stop once partial data is painted.
                setRefreshing(false);
              }
            },
          },
        );
        global.homeListLoader = false;
        dispatch(selectedCurrencyList(res));
        prefetchWalletActivityIfNeeded({
          dispatch,
          walletList: walletDetails,
          walletIndex: selectedWalletIndex,
          activityCache,
        });
      } catch (e) {
        console.log(e, 'getWalletData');
      } finally {
        setLoader(false);
        setRefreshing(false);
      }
    };

    if (fetchInFlightRef.current && !forcePriceRefresh) {
      return fetchInFlightRef.current;
    }

    const promise = runFetch();
    fetchInFlightRef.current = promise;
    promise.finally(() => {
      if (fetchInFlightRef.current === promise) {
        fetchInFlightRef.current = null;
      }
    });
    return promise;
  };

  const refreshWalletData = async () => {
    setRefreshing(true);
    await getWalletData({forcePriceRefresh: true, showLoader: false});
  };

  const selectWalletByIndex = async index => {
    if (index === selectedWalletIndex) {
      return;
    }
    if (isWalletHidden(walletDetails[index])) {
      return;
    }
    if (isWalletLocked(walletDetails[index])) {
      Toast.show(t('walletList.lockedSwitchBlocked'));
      return;
    }
    dispatch(setWalletIndex(index));
    clearFiatPriceCache();
    lastTokensFingerprintRef.current = getWalletTokensFingerprint(
      walletDetails,
      index,
    );
    const filteredDisabledData = getEnabledWalletTokens(walletDetails, index);
    setLoader(true);
    try {
      const res = await fetchWalletBalances(
        filteredDisabledData,
        defaultCurrencyRedux?.symbol,
        {forcePriceRefresh: true},
      );
      global.homeListLoader = false;
      dispatch(selectedCurrencyList(res));
    } catch (e) {
      console.log(e, 'selectWalletByIndex');
    } finally {
      setLoader(false);
    }
  };

  const getFiatBalance = selectedWalletArr => {
    const totalFiatBalance = (selectedWalletArr || []).reduce((total, item) => {
      // Prefer accurateBal for precise live value, fallback to balance.
      const balanceValue = !isEmpty(item?.accurateBal)
        ? parseNumericValue(item?.accurateBal)
        : parseNumericValue(item?.balance);
      const fiatValue = parseTokenFiatPrice(item?.fiatVal);
      return total + balanceValue * fiatValue;
    }, 0);

    if (totalFiatBalance > 0) {
      setConvertBal(totalFiatBalance.toFixed(3).toString());
    } else {
      setConvertBal(0);
    }
  };

  useEffect(() => {
    getFiatBalance(selectedWallet);
  }, [selectedWallet]);

  useEffect(() => {
    const activeWallet = walletDetails?.[selectedWalletIndex];
    if (!activeWallet || !isWalletHidden(activeWallet)) {
      return;
    }
    const nextIndex = findFirstVisibleWalletIndex(
      walletDetails,
      selectedWalletIndex,
    );
    if (nextIndex !== selectedWalletIndex) {
      dispatch(setWalletIndex(nextIndex));
    }
  }, [dispatch, selectedWalletIndex, walletDetails]);

  //get DefaultCurrency from db
  const getDefaultCurrency = () => {
    setDefaultCurrency(defaultCurrencyRedux?.Code);
  };

  //for search bar
  const onChangeSearch = query => setSearchQuery(query);
  //for search function
  const [searchQuery, setSearchQuery] = useState('');

  const filterdData = searchQuery
    ? selectedWallet?.filter(item => {
        const itemData = item?.currencyName.toUpperCase();
        const itemData2 = item?.currencySymbol?.toUpperCase();

        const textData = searchQuery.toUpperCase();
        return (
          itemData.indexOf(textData) > -1 || itemData2.indexOf(textData) > -1
        );
      })
    : selectedWallet;
  const fallbackDappListData = [
    {
      id: '1',
      title: t('walletHome.fallbackDapps.pancakeSwap1.title'),
      desc: t('walletHome.fallbackDapps.pancakeSwap1.desc'),
      url: 'https://pancakeswap.finance',
      iconLabel: '🐰',
      iconBg: '#66D9EA',
    },
    {
      id: '2',
      title: t('walletHome.fallbackDapps.uniswap1.title'),
      desc: t('walletHome.fallbackDapps.uniswap1.desc'),
      url: 'https://app.uniswap.org',
      iconLabel: '🦄',
      iconBg: '#FF2D9B',
    },
    {
      id: '3',
      title: t('walletHome.fallbackDapps.pancakeSwap2.title'),
      desc: t('walletHome.fallbackDapps.pancakeSwap2.desc'),
      url: 'https://pancakeswap.finance',
      iconLabel: '🥞',
      iconBg: '#9CA3AF',
    },
    {
      id: '4',
      title: t('walletHome.fallbackDapps.uniswap2.title'),
      desc: t('walletHome.fallbackDapps.uniswap2.desc'),
      url: 'https://app.uniswap.org',
      iconLabel: '🦄',
      iconBg: '#FF2D9B',
    },
  ];
  const dappListData = homeDapps?.length > 0 ? homeDapps : fallbackDappListData;

  const fetchHomeDapps = async () => {
    try {
      const [{status, data}] = await Promise.all([
        DappListApi({categoryId: 'All'}),
      ]);
      if (!status || isEmpty(data)) {
        return;
      }

      const source = Array.isArray(data) ? data : [data];
      const mergedDapps = [];
      source.forEach(section => {
        if (Array.isArray(section?.dapps)) {
          mergedDapps.push(...section.dapps);
        }
      });

      const topFive = mergedDapps.slice(0, 5).map((item, index) => ({
        id: String(item?._id || item?.id || index + 1),
        title: item?.title || t('walletHome.dappDefaultTitle'),
        desc: item?.description || '',
        url: item?.url || '',
        appimage: item?.appimage,
        iconLabel: index % 2 === 0 ? '🌐' : '🦄',
        iconBg: index % 2 === 0 ? '#66D9EA' : '#FF2D9B',
      }));

      if (topFive.length > 0) {
        setHomeDapps(topFive);
      }
    } catch (e) {
      console.log(e, 'err on fetchHomeDapps');
    }
  };

  const scrollOffsetY = useRef(new Animated.Value(0)).current;

  const renderDappItem = (item, index) => (
    <AppTouchable
      key={item.id}
      onPress={() => {
        if (!isEmpty(item?.url)) {
          dispatch(
            dappWeb({
              status: 'true',
              item,
            }),
          );
          props.navigation.navigate('Web3Browser');
        } else {
          props.navigation.navigate('Dapp');
        }
      }}
      style={{
        borderWidth: 1,
        borderColor: theme.theme === 'dark' ? '#374151' : '#E5E7EB',
        backgroundColor: theme.PrimaryCardColor || '#F8FAFC',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 8,
        flexDirection: rowDirection,
        alignItems: 'center',
        overflow: 'hidden',
      }}>
      <DappIcon
        appimage={item?.appimage}
        size={36}
        borderRadius={10}
        iconSize={18}
      />
      <Text
        numberOfLines={1}
        style={{
          flex: 1,
          marginStart: 10,
          fontFamily: Fonts.semiBold,
          fontSize: 14,
          color: theme.text,
          textAlign: rtlTextAlign,
        }}>
        {item.title}
      </Text>
      <Icon
        type={AppIcons.Feather}
        name={'chevron-right'}
        size={18}
        color={theme.theme === 'dark' ? Colors.WHITE : '#9CA3AF'}
      />
    </AppTouchable>
  );

  const filteredWallet = walletDetails[selectedWalletIndex]?.filter(
    (item, index) => {
      if (
        item?.currencySymbol === 'ETH' ||
        item?.currencySymbol === 'BNB' ||
        item?.currencySymbol === 'MATIC'
      ) {
        return item;
      }
    },
  );

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.background,
      }}>
      <StatusBar
        barStyle={theme?.theme == 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={theme.background}
        translucent={false}
      />
      <Animated.ScrollView
        style={{flex: 1}}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {y: scrollOffsetY}}}],
          {useNativeDriver: false},
        )}
        scrollEventThrottle={16}
        refreshControl={
          SelectBTN === 0 ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refreshWalletData}
              progressBackgroundColor={theme.primary}
              colors={[Colors.WHITE]}
            />
          ) : undefined
        }
        contentContainerStyle={{paddingBottom: getTabBarClearance(insets)}}>
        {tabIndex?.index == 0 && isHeader && (
          <HomeHeader
            filterdData={filterdData?.length}
            value={scrollOffsetY}
            walletName={walletDetails[selectedWalletIndex]?.[0]?.walletName}
            defaultCurrency={defaultCurrency}
            convertBal={convertBal}
            navigation={props?.navigation}
            selectedWallet={selectedWallet}
            theme={theme}
            loader={loader}
            walletList={walletDetails}
            selectedWalletIndex={selectedWalletIndex}
            onSelectWallet={selectWalletByIndex}
          />
        )}
        <View
          style={{
            marginHorizontal: 10,
            paddingVertical: 8,
          }}>
          {isHeader && (
            <View
              style={{
                marginHorizontal: 10,
                flexDirection: rowDirection,
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor:
                  filteredWallet?.length > 0 ? 'white' : 'transparent',
                padding: 5,
                borderRadius: 20,
                elevation: 1,
                shadowColor: theme.theme == 'dark' ? Colors.WHITE : Colors.BLACK,
                shadowOffset: {width: 0, height: 2},
                shadowRadius: 3.84,
              }}>
              <TouchableWithoutFeedback
                onPress={() => {
                  setSelectBTN(0);
                }}>
                {SelectBTN == 0 ? (
                  <LinearGradient
                    colors={['#0133A0', '#0459BA', '#0774CC', '#5BC4EB']}
                    start={tabGradientStart}
                    end={tabGradientEnd}
                    style={{
                      width: '50%',
                      paddingVertical: 10,
                      borderRadius: 20,
                    }}>
                    <Text
                      style={{
                        fontSize: 14,
                        fontFamily: Fonts.Medium,
                        color: Colors.WHITE,
                        textAlign: 'center',
                      }}>
                      {t('walletHome.tabs.tokens')}
                    </Text>
                  </LinearGradient>
                ) : (
                  <View
                    style={{
                      backgroundColor: 'transparent',
                      width: '50%',
                      paddingVertical: 10,
                      borderRadius: 20,
                    }}>
                    <Text
                      style={{
                        fontSize: 14,
                        fontFamily: Fonts.Medium,
                        color: Colors.PRIMARY,
                        textAlign: 'center',
                      }}>
                      {t('walletHome.tabs.tokens')}
                    </Text>
                  </View>
                )}
              </TouchableWithoutFeedback>
              {filteredWallet?.length > 0 && (
                <TouchableWithoutFeedback
                  onPress={() => {
                    setSelectBTN(1);
                  }}>
                  {SelectBTN == 1 ? (
                    <LinearGradient
                      colors={['#0133A0', '#0459BA', '#0774CC', '#5BC4EB']}
                      start={tabGradientStart}
                      end={tabGradientEnd}
                      style={{
                        width: '50%',
                        paddingVertical: 10,
                        borderRadius: 20,
                      }}>
                      <Text
                        style={{
                          fontSize: 14,
                          fontFamily: Fonts.Medium,
                          color: Colors.WHITE,
                          textAlign: 'center',
                        }}>
                        {t('walletHome.tabs.dapps')}
                      </Text>
                    </LinearGradient>
                  ) : (
                    <View
                      style={{
                        backgroundColor: 'transparent',
                        width: '50%',
                        paddingVertical: 10,
                        borderRadius: 20,
                      }}>
                      <Text
                        style={{
                          fontSize: 14,
                          fontFamily: Fonts.Medium,
                          color:
                            theme.theme == 'dark' ? Colors.WHITE : Colors.BLACK,
                          textAlign: 'center',
                        }}>
                        {t('walletHome.tabs.dapps')}
                      </Text>
                    </View>
                  )}
                </TouchableWithoutFeedback>
              )}
            </View>
          )}
          <KeyboardAwareScrollView scrollEnabled={false}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 10,
              }}>
              {tabIndex?.index == 0 && SelectBTN === 0 && (
                <View style={{flex: 1, marginHorizontal: 10}}>
                  <TouchableOpacity
                    onPress={() => {
                      props.navigation.navigate('SearchAll');
                    }}>
                    <Search
                      onChangeText={onChangeSearch}
                      placeholder={t('walletHome.searchPlaceholder')}
                      backgroundColor={theme.PrimaryCardColor}
                      placeholderTextColor={theme.text}
                      iconColor={theme.text}
                      borderRadius={12}
                      value={searchQuery}
                      editable={false}
                      onFocus={() => {
                        setHeader(false);
                      }}
                      onBlur={() => {
                        setHeader(true);
                      }}
                    />
                  </TouchableOpacity>
                </View>
              )}
              {tabIndex?.index == 0 && SelectBTN === 0 && (
                <TouchableOpacity
                  onPress={() => {
                    props.navigation.navigate('TokenList');
                  }}
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginEnd: 4,
                  }}>
                  <View
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 25,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor:
                        theme.theme == 'dark' ? '#1F2937' : '#EFF3F8',
                    }}>
                    <Icon
                      type={AppIcons.Feather}
                      name={'filter'}
                      size={20}
                      color={theme.theme == 'dark' ? Colors.WHITE : Colors.PRIMARY}
                    />
                  </View>
                </TouchableOpacity>
              )}
              {tabIndex?.index == 0 && SelectBTN === 0 && (
                <TouchableOpacity
                   onPress={() => {
                    props.navigation.navigate('WalletActivity');
                  }}
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginEnd: 4,
                  }}>
                   <View
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 25,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor:
                        theme.theme == 'dark' ? '#1F2937' : '#EFF3F8',
                    }}>
                    <Icon
                      type={AppIcons.Feather}
                      name={'clock'}
                      size={20}
                      color={theme.theme == 'dark' ? Colors.WHITE : Colors.PRIMARY}
                    />
                  </View>
                </TouchableOpacity>
              )}
              {/* {tabIndex?.index == 0 && SelectBTN === 0 && (
                <TouchableOpacity
                  onPress={() => {
                    props.navigation.navigate('WalletActivity');
                  }}
                  style={{
                    borderWidth: 1,
                    borderColor: theme.theme === 'dark' ? '#3A4250' : '#D7DEE8',
                    borderRadius: 10,
                    paddingHorizontal: 10,
                    height: 44,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginStart: 10,
                    backgroundColor: theme.PrimaryCardColor,
                  }}>
                  <Text
                    style={{
                      fontFamily: Fonts.semiBold,
                      fontSize: 12,
                      color: theme.text,
                    }}>
                    {t('walletHistory.allActivity')}
                  </Text>
                </TouchableOpacity>
              )} */}
            </View>
          </KeyboardAwareScrollView>
        </View>

        <View style={{marginTop: 10}} />
        {SelectBTN == 0 && filterdData?.length == 0 ? (
          <>
            <Text
              style={{
                textAlign: rtlTextAlign,
                writingDirection,
                fontFamily: Fonts.semiBold,
                fontSize: 14,
                color: Colors.GREY,
                marginTop: 40,
                marginHorizontal: 20,
              }}>
              {t('walletHome.noTokensFound')}
            </Text>
            <TouchableOpacity
              onPress={() => {
                props.navigation.navigate('TokenList');
              }}>
              <Text
                style={{
                  textAlign: rtlTextAlign,
                  writingDirection,
                  fontFamily: Fonts.semiBold,
                  fontSize: 12,
                  color: theme.text,
                  marginTop: 5,
                  marginHorizontal: 20,
                }}>
                {t('walletHome.enableAssets')}
              </Text>
            </TouchableOpacity>
          </>
        ) : SelectBTN == 0 ? (
          <HomeCurrencyList
            filterdData={filterdData}
            defaultCurrency={defaultCurrency}
            navigation={props.navigation}
            loader={loader}
            theme={theme}
            scrollEnabled={false}
            refreshing={refreshing}
            onRefresh={refreshWalletData}
          />
        ) : (
          <View style={{marginHorizontal: 20}}>
            <Text
              style={{
                fontFamily: Fonts.Bold,
                fontSize: 16,
                color: theme.text,
                marginBottom: 10,
                textAlign: rtlTextAlign,
                writingDirection,
              }}>
              {t('walletHome.exchange')}
            </Text>
            {dappListData.map((item, index) => renderDappItem(item, index))}
          </View>
        )}
      </Animated.ScrollView>
      <>
        {!isEmpty(successTransactionDetails?.explorerURL) ? (
          <AppModel
            setModalVisible={setModalVisible}
            modalVisible={modalVisible}
            title={t('walletHome.modals.transferCryptoTitle')}
            description={
              t('walletHome.modals.transferCryptoDescription')
            }
            isokBtn={true}
            isokBtnFun={() => {
              console.log('isokBtnFun clicked');
              setModalVisible(!modalVisible);
              dispatch(setTransactionStatus({}));
              props.navigation.navigate('WalletHistoryWebView', {
                url:
                  successTransactionDetails?.explorerURL +
                  successTransactionDetails?.hash,
              });
            }}
            iscloseBtn={true}
            okTitle={t('walletHome.modals.viewDetails')}
            iscloseBtnFun={() => {
              setModalVisible(!modalVisible);
              dispatch(setTransactionStatus({}));
            }}
            icnName={'checkcircle'}
            icnType={AppIcons.AntDesign}
            closeTitle={t('walletHome.modals.close')}
          />
        ) : (
          <AppModel
            setModalVisible={setModalVisible}
            modalVisible={modalVisible}
            title={t('walletHome.modals.success')}
            description={successTransactionDetails?.msg}
            iscloseBtn={true}
            iscloseBtnFun={() => {
              console.log('iscloseBtnFun clicked');
              setModalVisible(!modalVisible);
              dispatch(setTransactionStatus({}));
            }}
            closeTitle={t('walletHome.modals.close')}
            icnName={'checkcircle'}
            icnType={AppIcons.AntDesign}
          />
        )}
      </>
    </View>
  );
};

export default WalletHome;
