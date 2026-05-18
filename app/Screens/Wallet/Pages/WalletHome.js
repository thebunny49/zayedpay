import React, {useContext, useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  AppState,
  BackHandler,
  StatusBar,
  Animated,
  Image,
  TouchableWithoutFeedback,
  FlatList,
} from 'react-native';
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
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
//utils
import {Fonts} from '../../../assets/Fonts/Fonts';
import {
  addWallet,
  setTransactionStatus,
  setWalletIndex,
} from '../../../Redux/Actions/walletDetailsAction';
import {
  getBalance,
  getBalanceMultiCall,
} from '../../../BlockChainActions/getBalance';
import AppModel from '../../../Global/Components/AppModel';
import {Images} from '../../../assets/Images/Images';
import {DappListApi, DappcategoryApi, updateCurrencyData} from '../../../api/Actions';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {WalletConstants} from '../../../config/Wallet/WalletConstants';
import LinearGradient from 'react-native-linear-gradient';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../localization/DirectionProvider';

let intervalId;
const WalletHome = props => {
  const {t} = useTranslation();
  const {rowDirection, textAlign: rtlTextAlign, isRtl} = useDirection();
  const tabGradientStart = isRtl ? {x: 1, y: 0.5} : {x: 0, y: 0.5};
  const tabGradientEnd = isRtl ? {x: 0, y: 0.5} : {x: 1, y: 0.5};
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
  //theme config
  const theme = useContext(themeContext);
  //for handling app state
  useEffect(() => {
    setTabIndex({
      index: 0,
      label: tabList[0]?.name,
    });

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
    label: tabList[0]?.name,
  });

  const parseNumericValue = value => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  useFocusEffect(
    React.useCallback(() => {
      if (
        !isEmpty(successTransactionDetails?.hash) ||
        !isEmpty(successTransactionDetails?.msg)
      ) {
        setModalVisible(true);
      }
      if (selectedWallet?.length == 0) {
        setLoader(true);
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
        label: tabList[0]?.name,
      });
      if (!isEmpty(defaultCurrency) && !isEmpty(walletDetails)) {
        getWalletData();
      }
      return () => {};
    }, [defaultCurrency, selectedWalletIndex, walletDetails]),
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
            label: tabList[0]?.name,
          });
          return true;
        } else if (tabIndex?.index == 2) {
          setTabIndex({
            index: 1,
            label: tabList[1]?.name,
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

  //getting selected wallet details
  const getWalletData = async () => {
    setLoader(true);
    let filteredDisabledData = [];
    walletDetails[selectedWalletIndex]?.map((paramData, paramIndex) => {
      if (
        paramData?.tokenType === 'ERC20' ||
        paramData?.tokenType === 'BEP20'
      ) {
        global.walletAddressForConnectWallet = paramData?.walletaddress;
        global.privatKeyForConnectWallet = paramData?.privKey;
      }
      if (paramData.enabledStatus == true) {
        filteredDisabledData.push(paramData);
      }
    });

    if (loader) {
      dispatch(selectedCurrencyList(filteredDisabledData));
    }
    try {
      const {res} = await fetchBalance(filteredDisabledData);
      global.homeListLoader = false;
      dispatch(selectedCurrencyList(res));
      setLoader(false);
    } catch (e) {
      setLoader(false);
    }
  };

  async function fetchBalance(data) {
    const {currencyList = []} = await getFiatPriceandImage(data);

    const filteredNetworks = currencyList?.filter((item, index) => {
      if (
        item?.contractAddress == '' ||
        (item?.evmType != 'ETH' && item?.evmType != 'BNB')
      ) {
        return item;
      }
    });
    const filteredTokensErc20 = currencyList?.filter((item, index) => {
      if (
        item?.contractAddress != '' &&
        item?.evmType == 'ETH' &&
        item?.tokenType == 'ERC20'
      ) {
        return item;
      }
    });
    // console.log('filteredTokensErc20++', filteredTokensErc20?.length);
    const filteredTokensBep20 = currencyList?.filter((item, index) => {
      if (
        item?.contractAddress != '' &&
        item?.evmType == 'BNB' &&
        item?.tokenType === 'BEP20'
      ) {
        return item;
      }
    });
    // console.log('filteredTokensBep20++', filteredTokensBep20?.length);
    const {result} = await getBalanceMultiCall(
      filteredTokensErc20,
      WalletConstants.ETH_RPC,
    );
    const {result1} = await getBalanceMultiCall(
      filteredTokensBep20,
      WalletConstants.BNB_RPC,
    );
    // console.log('token balance result1', result1);

    for (let i = 0; i < filteredNetworks.length; i++) {
      const {balance, accurateBal} = await getBalance(filteredNetworks[i]);
      console.log(accurateBal, 'accurateBal+++');

      filteredNetworks[i].balance = parseFloat(balance);
      filteredNetworks[i].accurateBal = accurateBal;
    }

    let finalResult = [...filteredNetworks, ...result, ...result1];

    const formatedresult = await updateResultOrder(finalResult, data);
    const SortBalFiat = await sortFiatVal(formatedresult, data);
    return {res: SortBalFiat};
  }

  const selectWalletByIndex = async index => {
    if (index === selectedWalletIndex) {
      return;
    }
    dispatch(setWalletIndex(index));
    let filteredDisabledData = [];
    walletDetails[index]?.forEach(paramData => {
      if (
        paramData?.tokenType === 'ERC20' ||
        paramData?.tokenType === 'BEP20'
      ) {
        global.walletAddressForConnectWallet = paramData?.walletaddress;
        global.privatKeyForConnectWallet = paramData?.privKey;
      }
      if (paramData.enabledStatus == true) {
        filteredDisabledData.push(paramData);
      }
    });
    setLoader(true);
    try {
      const {res} = await fetchBalance(filteredDisabledData);
      global.homeListLoader = false;
      dispatch(selectedCurrencyList(res));
    } catch (e) {
      console.log(e, 'selectWalletByIndex');
    } finally {
      setLoader(false);
    }
  };

  async function updateResultOrder(finalResult, data) {
    const positionMap = new Map();
    data.forEach((obj, index) => {
      positionMap.set(obj._id, index);
    });

    finalResult.sort((a, b) => {
      const positionA = positionMap.get(a._id);
      const positionB = positionMap.get(b._id);
      return positionA - positionB;
    });
    // console.log(finalResult, 'finalResult++');

    return finalResult;
  }

  async function sortFiatVal(formatedresult, data) {
    const positionMap = new Map();
    data.forEach((obj, index) => {
      positionMap.set(obj._id, index);
    });

    formatedresult?.sort((a, b) => {
      const aVal = parseFloat(a.balance * a.fiatVal); // Default to 0 if fiatVal is invalid
      const bVal = parseFloat(b.balance * b.fiatVal);

      return bVal - aVal; // Sort in descending order (highest first)
    });

    return formatedresult;
  }

  const getFiatBalance = selectedWalletArr => {
    const totalFiatBalance = (selectedWalletArr || []).reduce((total, item) => {
      // Prefer accurateBal for precise live value, fallback to balance.
      const balanceValue = !isEmpty(item?.accurateBal)
        ? parseNumericValue(item?.accurateBal)
        : parseNumericValue(item?.balance);
      const fiatValue = parseNumericValue(item?.fiatVal);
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

  const getFiatPriceandImage = async data => {
    try {
      let partDta = [];
      data?.map((item, index) => {
        partDta.push({
          contractAddress: item?.contractAddress,
          currencySymbol: item?.currencySymbol,
          imgUrl: item?.imgUrl,
          fiatVal: item?.fiatVal,
          capId: item?.capId,
        });
      });
      let params = {
        fiatSymbol: defaultCurrencyRedux?.symbol,
        walletArr: partDta,
      };
      // console.log(params, 'params');
      if (!isEmpty(params?.walletArr)) {
        const {currencyListRes = []} = await updateCurrencyData(params);
        for (var c = 0; c < data.length; c++) {
          data[c].imgUrl =
            currencyListRes[c]?.imgUrl == '' ? '' : currencyListRes[c]?.imgUrl;
          data[c].fiatVal = currencyListRes[c]?.fiatVal ?? data[c]?.fiatVal ?? 0;
        }

        return {
          currencyList: data,
        };
      } else {
        return {
          currencyList: [],
        };
      }
    } catch (err) {
      console.log(err, 'err on getFiatPriceandImage');
      return {
        currencyList: Array.isArray(data) ? data : [],
      };
    }
  };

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
      iconLabel: '🐰',
      iconBg: '#66D9EA',
    },
    {
      id: '2',
      title: t('walletHome.fallbackDapps.uniswap1.title'),
      desc: t('walletHome.fallbackDapps.uniswap1.desc'),
      iconLabel: '🦄',
      iconBg: '#FF2D9B',
    },
    {
      id: '3',
      title: t('walletHome.fallbackDapps.pancakeSwap2.title'),
      desc: t('walletHome.fallbackDapps.pancakeSwap2.desc'),
      iconLabel: '🥞',
      iconBg: '#9CA3AF',
    },
    {
      id: '4',
      title: t('walletHome.fallbackDapps.uniswap2.title'),
      desc: t('walletHome.fallbackDapps.uniswap2.desc'),
      iconLabel: '🦄',
      iconBg: '#FF2D9B',
    },
  ];
  const dappListData = homeDapps?.length > 0 ? homeDapps : fallbackDappListData;

  const fetchHomeDapps = async () => {
    try {
      let categoryId = 'All';
      const {status: categoryStatus, data: categoryData} = await DappcategoryApi();
      if (categoryStatus && Array.isArray(categoryData) && categoryData?.length > 0) {
        categoryId =
          categoryData[0]?._id == '65fbbdb17a697dd0f7d4efc5'
            ? 'All'
            : categoryData[0]?._id;
      }

      const {status, data} = await DappListApi({categoryId});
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

  const filteredWallet = walletDetails[selectedWalletIndex]?.filter(
    (item, index) => {
      if (item?.currencySymbol === 'ETH' || item?.currencySymbol === 'BNB') {
        return item;
      }
    },
  );

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.background,
      }}>
      <StatusBar
        barStyle={theme?.theme == 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={theme.background}
      />
      <View style={{flex: 1}}>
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
                  filteredWallet?.length > 0
                    ? "white"
                    : 'transparent',
                padding: 5,
                borderRadius: 20,
                elevation: 1,
                shadowColor: theme.theme == 'dark' ? Colors.WHITE : Colors.BLACK,
                shadowOffset: {width: 0, height: 2},
                // shadowOpacity: 0.25,
                shadowRadius: 3.84,
              }}>
              <TouchableWithoutFeedback
                onPress={() => {
                  setSelectBTN(0);
                  // props.navigation.navigate('SendList');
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
                          color: theme.theme == 'dark' ? Colors.WHITE : Colors.BLACK,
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
                flexDirection: rowDirection,
                alignItems: 'center',
                marginTop: 10,
              }}>
              {tabIndex?.index == 0 && (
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

              {tabIndex?.index == 0 && (
                <TouchableOpacity
                  onPress={() => {
                    props.navigation.navigate('TokenList');
                  }}>
                  <View
                    style={{
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginStart: 10,
                    }}>
                    {theme.theme != 'dark' ? (
                      <Image
                        source={Images.Filter_Home}
                        style={{
                          display: 'flex',
                          width: 50,
                          height: 50,
                        }}
                        resizeMode="contain"
                      />
                    ) : (
                      <Image
                        source={Images.FiterDark}
                        style={{
                          display: 'flex',
                          width: 50,
                          height: 50,
                        }}
                        resizeMode="contain"
                      />
                    )}
                  </View>
                </TouchableOpacity>
              )}
            </View>
          </KeyboardAwareScrollView>
        </View>
        <>
          <View style={{marginTop: 10}} />
          {SelectBTN == 0 && filterdData?.length == 0 ? (
            <>
              <Text
                style={{
                  textAlign: 'center',
                  fontFamily: Fonts.semiBold,
                  fontSize: 14,
                  color: Colors.GREY,
                  marginTop: 40,
                }}>
                {t('walletHome.noTokensFound')}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  props.navigation.navigate('TokenList');
                }}>
                <Text
                  style={{
                    textAlign: 'center',
                    fontFamily: Fonts.semiBold,
                    fontSize: 12,
                    color: theme.text,
                    marginTop: 5,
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
              onScroll={Animated.event(
                [{nativeEvent: {contentOffset: {y: scrollOffsetY}}}],
                {
                  useNativeDriver: false,
                },
              )}
              refreshing={refreshing}
              onRefresh={getWalletData}
            />
          ) : (
            <View style={{flex: 1, marginHorizontal: 20}}>
              <View
                style={{
                  marginBottom: 12,
                }}>
                <View
                  style={{
                    flexDirection: rowDirection,
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                  <Text
                    style={{
                      fontFamily: Fonts.Bold,
                      fontSize: 32 / 2,
                      color: '#1F2937',
                    }}>
                    {t('walletHome.exchange')}
                  </Text>
                  <Icon type={AppIcons.Feather} name={'chevron-up'} size={18} color={'#111827'} />
                </View>
             
              </View>

              <FlatList
                data={dappListData}
                keyExtractor={item => item.id}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled={true}
                style={{flex: 1}}
                contentContainerStyle={{paddingBottom: 100}}
                renderItem={({item, index}) => (
                  <TouchableOpacity
                    onPress={() => {
                      props.navigation.navigate('Dapp');
                    }}
                    style={{
                      borderWidth: 1,
                      borderColor: index === 0 ? '#108CE5' : '#DDE2EA',
                      backgroundColor: '#F8FAFC',
                      borderRadius: 18,
                      paddingHorizontal: 14,
                      paddingVertical: 14,
                      marginBottom: 12,
                      flexDirection: rowDirection,
                      alignItems: 'center',
                      shadowColor: '#000',
                      shadowOffset: {width: 0, height: 2},
                      shadowOpacity: 0.08,
                      shadowRadius: 4,
                      elevation: 2,
                    }}>
                    <View
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: 18,
                        backgroundColor: '#E6EDF3',
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderWidth: 1,
                        borderColor: '#E5E7EB',
                      }}>
                      <View
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 20,
                          backgroundColor: item.iconBg,
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                        <Text style={{fontSize: 22}}>{item.iconLabel}</Text>
                      </View>
                    </View>
                    <View style={{flex: 1, marginStart: 14}}>
                      <Text
                        style={{
                          fontFamily: Fonts.Bold,
                          fontSize: 14,
                          color: '#111827',
                          textAlign: rtlTextAlign,
                        }}>
                        {item.title}
                      </Text>
                      <Text
                        style={{
                          marginTop: 3,
                          fontFamily: Fonts.Medium,
                          fontSize: 12,
                          lineHeight: 18,
                          color: '#667085',
                          textAlign: rtlTextAlign,
                        }}>
                        {item.desc}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}
        </>
      </View>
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
    </SafeAreaView>
  );
};

export default WalletHome;
