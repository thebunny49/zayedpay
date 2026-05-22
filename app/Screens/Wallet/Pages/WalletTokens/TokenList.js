import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import Search from '../../../../Global/Components/Search';
import isEmpty from '../../../../Global/Helper/isEmpty';
import ToggleSwitch from 'toggle-switch-react-native';
import {useFocusEffect} from '@react-navigation/native';
import uuid from 'react-native-uuid';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppMainHeader from '../../../../Global/Components/AppMainHeader';
import {
  addValuestoArrofObj,
  deleteObjectFromArray,
  updateArrValuePosition,
  updateInnerArray,
  updateObjectProperty,
} from '../../../../Global/Helper/HelperJSFunc';
import {useDispatch, useSelector} from 'react-redux';
import {getCustomTokenNetworks} from '../../../../BlockChainActions/Wallet';
import {CurrencyImages} from '../../../../assets/Images/CurrencyImages';
import {addWallet} from '../../../../Redux/Actions/walletDetailsAction';
import {getTokenListApi} from './Actions';
import {useDirection} from '../../../../localization/DirectionProvider';
import {enrichTokenListIconMeta} from '../../../../config/Wallet/tokenIconMeta';

/** Match wallet row to catalog row (same rules as addValuestoArrofObj). */
const walletRowMatchesToken = (walletRow, tokenRow) => {
  const tokenAddr = tokenRow?.contractAddress ?? '';
  if (tokenAddr === '') {
    return walletRow?.currencySymbol === tokenRow?.currencySymbol;
  }
  return walletRow?.contractAddress === tokenRow?.contractAddress;
};

/** Sync enabled flags from Redux wallet slice into list rows (no API refetch). */
const mergeEnabledFromWallet = (rows, walletSlice) => {
  if (!rows?.length || !walletSlice?.length) {
    return rows;
  }
  return rows.map(row => {
    const match = walletSlice.find(w => walletRowMatchesToken(w, row));
    if (!match) {
      return row;
    }
    return {...row, enabledStatus: match.enabledStatus};
  });
};

const TokenList = props => {
  //theme config
  const theme = useContext(themeContext);
  const {rowDirection, textAlign} = useDirection();
  const style = useMemo(
    () => styles(theme, rowDirection, textAlign),
    [theme, rowDirection, textAlign],
  );
  const dispatch = useDispatch();
  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const walletListRef = useRef(walletList);
  const selectedWalletIndexRef = useRef(selectedWalletIndex);
  walletListRef.current = walletList;
  selectedWalletIndexRef.current = selectedWalletIndex;

  const [tokenList, setTokenList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const tokenListRef = useRef([]);

  const [addCustomTokenOptionVisible, setAddCustomTokenOptionVisible] =
    useState(false);

  const onChangeSearch = useCallback(query => {
    setSearchQuery(query);
  }, []);

  const [searchQuery, setSearchQuery] = useState('');

  const filterdData = useMemo(() => {
    if (!searchQuery) {
      return tokenList;
    }
    const textData = searchQuery.toUpperCase();
    return tokenList.filter(item => {
      const itemData = (item.currencyName || '').toUpperCase();
      const itemData2 = (item?.currencySymbol || '').toUpperCase();
      return itemData.includes(textData) || itemData2.includes(textData);
    });
  }, [searchQuery, tokenList]);

  const buildMergedTokenList = useCallback(currencyRows => {
    const idx = selectedWalletIndexRef.current;
    const slice = walletListRef.current[idx] || [];
    const defaultList = enrichTokenListIconMeta(
      addValuestoArrofObj(currencyRows, slice),
    );
    const customArr = enrichTokenListIconMeta(
      slice?.filter(item => item.isCustomToken),
    );
    return [...defaultList, ...customArr];
  }, []);

  const resolveAddCustomVisible = useCallback(async () => {
    const {data: networkRows} = await getCustomTokenNetworks();
    const slice = walletListRef.current[selectedWalletIndexRef.current];
    return (
      slice?.some(item1 =>
        networkRows?.some(item2 => item1?.currencyName === item2?.currencyName),
      ) ?? false
    );
  }, []);

  useEffect(() => {
    tokenListRef.current = tokenList;
  }, [tokenList]);

  // Sync toggle state from Redux without refetching the catalog API.
  useEffect(() => {
    const slice = walletList[selectedWalletIndex];
    if (!slice?.length) {
      return;
    }
    setTokenList(prev =>
      prev.length ? mergeEnabledFromWallet(prev, slice) : prev,
    );
  }, [walletList, selectedWalletIndex]);

  const loadScreenData = useCallback(async ({isPullRefresh = false} = {}) => {
    const showFullLoader =
      !isPullRefresh && tokenListRef.current.length === 0;

    if (isPullRefresh) {
      setRefreshing(true);
    } else if (showFullLoader) {
      setIsLoading(true);
    }

    try {
      const [tokenRes, showAddCustom] = await Promise.all([
        getTokenListApi({forceRefresh: isPullRefresh}),
        resolveAddCustomVisible(),
      ]);

      setAddCustomTokenOptionVisible(showAddCustom);

      if (tokenRes?.status && Array.isArray(tokenRes.data)) {
        const merged = buildMergedTokenList(tokenRes.data);
        tokenListRef.current = merged;
        setTokenList(merged);
      }
    } catch (e) {
      console.log(e, 'err on loadScreenData');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [buildMergedTokenList, resolveAddCustomVisible]);

  const enableassets = useCallback(
    async item => {
      const walletListCurrent = walletListRef.current;
      const idx = selectedWalletIndexRef.current;
      let walletArr = [...(walletListCurrent[idx] || [])];

      const filteredWallet =
        item?.tokenType === 'TRC20'
          ? walletArr?.filter((item2, index2) => {
              if (item2?.tokenType === 'TRC20') {
                return item2;
              }
            })
          : [];
      let params = {
        _id: uuid.v4(),
        walletName: walletArr[0]?.walletName,
        walletType: walletArr[0]?.walletType,
        walletaddress: !isEmpty(filteredWallet)
          ? filteredWallet[0]?.walletaddress
          : walletArr[0]?.walletaddress,
        privKey: !isEmpty(filteredWallet)
          ? filteredWallet[0]?.privKey
          : walletArr[0]?.privKey,
        mnemonic: !isEmpty(walletArr[0]?.mnemonic)
          ? walletArr[0]?.mnemonic
          : '',
        path: walletArr[0]?.path,
        publicKey: walletArr[0]?.publicKey,
        currencySymbol: item?.currencySymbol,
        currencyName: item?.currencyName,
        tokenType: item?.tokenType,
        contractAddress: item?.contractAddress,
        enabledStatus: true,
        isCustomToken: item?.isCustomToken,
        decimal: item?.decimal,
        balance: 0,
        accurateBal: 0,
        fiatVal: item?.fiatVal,
        change: item?.change,
        imgUrl: item?.imgUrl,
        capId: item?.capId,
        chainId: item?.chainId,
        evmType: item?.evmType,
      };

      const checkSymbol = obj => obj.currencySymbol === params.currencySymbol;
      const checkContractAddress = obj =>
        obj.contractAddress === params.contractAddress;

      const filteredSymbol = walletArr?.some(checkSymbol);
      const filterContractAddress = walletArr?.some(checkContractAddress);

      const checkExist =
        params?.contractAddress === '' ? filteredSymbol : filterContractAddress;

      if (!checkExist) {
        if (!isEmpty(item?.capId)) {
          walletArr.push(params);
        } else {
          walletArr.push(params);
        }

        let newArrayofArrays = updateInnerArray(
          walletListCurrent,
          idx,
          walletArr,
        );
        dispatch(addWallet(newArrayofArrays));
      } else if (checkExist) {
        const oldindex =
          params?.contractAddress === ''
            ? walletArr?.findIndex(
                obj => obj.currencySymbol === params.currencySymbol,
              )
            : walletArr?.findIndex(
                obj => obj.contractAddress === params.contractAddress,
              );

        const positionUpdated = updateArrValuePosition(
          walletArr,
          oldindex,
          walletArr?.length - 1,
        );
        // One rebuild + one dispatch (avoids N Redux updates and full-screen lag).
        const withEnabled = positionUpdated.map(walletListItem => {
          const symMatch =
            params?.contractAddress === '' &&
            walletListItem.currencySymbol === params.currencySymbol;
          const addrMatch =
            params?.contractAddress !== '' &&
            walletListItem.contractAddress === params.contractAddress;
          if (symMatch || addrMatch) {
            return {...walletListItem, enabledStatus: true};
          }
          return walletListItem;
        });
        const newArrayofArrays = updateInnerArray(
          walletListCurrent,
          idx,
          withEnabled,
        );
        dispatch(addWallet(newArrayofArrays));
      }
    },
    [dispatch],
  );

  const disable_coin = useCallback(
    async tokenItem => {
      const walletListCurrent = walletListRef.current;
      const idx = selectedWalletIndexRef.current;
      const slice = walletListCurrent[idx];
      if (!slice) {
        return;
      }
      const index = slice.findIndex(
        row =>
          row?.currencySymbol === tokenItem?.currencySymbol &&
          row?.contractAddress === tokenItem?.contractAddress,
      );
      if (index === -1) {
        return;
      }
      const newArray = updateObjectProperty(
        walletListCurrent,
        idx,
        index,
        'enabledStatus',
        false,
      );
      dispatch(addWallet(newArray));
    },
    [dispatch],
  );

  const deleteCustomToken = useCallback(() => {
    const walletListCurrent = walletListRef.current;
    const idx = selectedWalletIndexRef.current;
    const slice = walletListCurrent[idx];
    if (!slice) {
      return;
    }
    let deleteCustomArr = slice.filter(
      item => item.isCustomToken && !item.enabledStatus,
    );
    if (!isEmpty(deleteCustomArr)) {
      deleteCustomArr?.map((item, index) => {
        let newArray = deleteObjectFromArray(walletListCurrent, item?._id);
        dispatch(addWallet(newArray));
      });
    }
  }, [dispatch]);

  useFocusEffect(
    React.useCallback(() => {
      loadScreenData();
      return () => {};
    }, [loadScreenData]),
  );

  useFocusEffect(
    React.useCallback(() => {
      const unsubscribe = props.navigation.addListener('beforeRemove', () => {
        deleteCustomToken();
      });
      return () => {
        unsubscribe();
      };
    }, [props?.navigation, deleteCustomToken]),
  );

  const toggleFunction = useCallback(
    async (tokenItem, value) => {
      if (value === true) {
        await enableassets(tokenItem);
      } else {
        await disable_coin(tokenItem);
      }
    },
    [enableassets, disable_coin],
  );

  const keyExtractor = useCallback((item, index) => {
    const addr = item?.contractAddress ?? 'native';
    return `${String(addr)}_${item?.currencySymbol ?? ''}_${index}`;
  }, []);

  const listHeader = useMemo(
    () => (
      <View style={style.searchWrap}>
        <View style={style.searchInner}>
          <Search onChangeText={onChangeSearch} value={searchQuery} />
        </View>
      </View>
    ),
    [onChangeSearch, searchQuery, style.searchInner, style.searchWrap],
  );

  const listEmpty = useCallback(() => {
    if (isLoading) {
      return (
        <View style={style.loaderWrap}>
          <ActivityIndicator color={Colors.PRIMARY} size="large" />
        </View>
      );
    }
    return (
      <View style={style.emptyWrap}>
        <Text style={style.emptyTitle}>No Assets Found !</Text>
      </View>
    );
  }, [isLoading, style]);

  const renderItem = useCallback(
    ({item}) => (
      <View style={style.tokenCard}>
        <View style={style.leftCol}>
          <View style={style.tokenIconOuter}>
            {CurrencyImages(
              item?.imgUrl || '',
              item?.tokenType,
              item?.currencySymbol,
              item?.capId,
            )}
          </View>
        </View>
        <View style={style.rightCol}>
          <View style={style.rowTop}>
            <View style={style.nameWrap}>
              <Text style={style.currencySymbolTxt}>
                {!isEmpty(item?.currencySymbol)
                  ? item?.currencySymbol
                  : item?.currency}
              </Text>
            </View>

            {!isEmpty(item?.contractAddress) && (
              <View style={style.tokenTypeBadge}>
                <Text style={style.tokenTypeTxt}>{item?.tokenType}</Text>
              </View>
            )}
          </View>

          <View style={style.rowBottom}>
            <Text style={style.currencyNameTxt}>{item?.currencyName}</Text>
            <View style={style.toggleWrap}>
              <ToggleSwitch
                isOn={item?.enabledStatus}
                onColor={theme.primary || Colors.PRIMARY}
                offColor={'#D1D5DB'}
                circleColor={theme.background}
                size="medium"
                onToggle={value => toggleFunction(item, value)}
              />
            </View>
          </View>
        </View>
      </View>
    ),
    [style, theme, toggleFunction],
  );

  return (
    <>
      <SafeAreaView style={style.topSafeArea} />
      <SafeAreaView style={style.container}>
        <AppMainHeader
          name={'Manage Assets'}
          leftImage={'backMain'}
          rightImage={addCustomTokenOptionVisible ? 'AddTokens' : ''}
        />
        <FlatList
          data={filterdData}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={listEmpty}
          contentContainerStyle={[
            style.contentContainer,
            style.listContent,
            filterdData.length === 0 ? style.listContentWhenEmpty : null,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={12}
          maxToRenderPerBatch={10}
          windowSize={8}
          removeClippedSubviews={Platform.OS === 'android'}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadScreenData({isPullRefresh: true})}
              progressBackgroundColor={Colors.PRIMARY}
              colors={[Colors.BLACK]}
            />
          }
        />
      </SafeAreaView>
    </>
  );
};

export default TokenList;

const styles = (theme, rowDirection, textAlign) =>
  StyleSheet.create({
    topSafeArea: {
      flex: 0,
      backgroundColor: Colors.PRIMARY,
    },
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    contentContainer: {
      paddingBottom: 20,
    },
    searchWrap: {
      marginBottom: 10,
      marginTop: 10,
    },
    searchInner: {
      marginHorizontal: 16,
    },
    listContent: {
      paddingBottom: 10,
    },
    listContentWhenEmpty: {
      flexGrow: 1,
    },
    loaderWrap: {
      alignItems: 'center',
      marginTop: 16,
    },
    emptyWrap: {
      marginTop: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyTitle: {
      fontFamily: Fonts.Bold,
      fontSize: 14,
      color: Colors.GREY,
    },
    tokenCard: {
      borderRadius: 14,
      elevation: 1,
      shadowColor: Colors.GREY,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.12,
      shadowRadius: 4,
      marginBottom: 10,
      flexDirection: rowDirection,
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginHorizontal: 16,
      marginTop: 4,
      borderWidth: 1,
      borderColor: Colors.CARDCOLOR,
      backgroundColor:
        theme.theme === 'dark' ? theme.PrimaryCardColor : Colors.CARDCOLOR,
    },
    leftCol: {
      flex: 0.18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tokenIconOuter: {
      backgroundColor: Colors.CARDCOLOR,
      borderRadius: 50,
      alignSelf: 'center',
      justifyContent: 'center',
      alignItems: 'center',
      width: 38,
      height: 38,
    },
    rightCol: {
      flex: 0.82,
    },
    rowTop: {
      flexDirection: rowDirection,
      alignItems: 'center',
      marginBottom: 4,
    },
    rowBottom: {
      flexDirection: rowDirection,
      alignItems: 'center',
      marginTop: 2,
      justifyContent: 'space-between',
    },
    nameWrap: {
      flexDirection: rowDirection,
      alignItems: 'center',
    },
    currencyNameTxt: {
      fontSize: 12,
      color: Colors.GREY,
      fontFamily: Fonts.semiBold,
      flex: 1,
      paddingEnd: 8,
      textAlign,
    },
    currencySymbolTxt: {
      fontSize: 16,
      color: theme.text,
      fontFamily: Fonts.Bold,
      textAlign,
    },
    tokenTypeBadge: {
      marginStart: 6,
      borderRadius: 6,
      paddingHorizontal: 6,
      paddingVertical: 3,
      backgroundColor: Colors.PRIMARY,
    },
    tokenTypeTxt: {
      fontSize: 10,
      color: Colors.WHITE,
      fontFamily: Fonts.semiBold,
    },
    toggleWrap: {
      alignItems: 'flex-end',
      justifyContent: 'center',
    },
  });
