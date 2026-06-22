import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  Text,
  View,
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
  deleteObjectFromArray,
  updateArrValuePosition,
  updateInnerArray,
  updateObjectProperty,
} from '../../../../Global/Helper/HelperJSFunc';
import {useDispatch, useSelector} from 'react-redux';
import {getCustomTokenNetworks} from '../../../../BlockChainActions/Wallet';
import {CurrencyImages} from '../../../../assets/Images/CurrencyImages';
import {addWallet} from '../../../../Redux/Actions/walletDetailsAction';
import {
  getTokenListApi,
  getCachedCatalogRows,
  isCatalogCacheStale,
  normalizeCatalogRow,
} from './Actions';
import {useDirection} from '../../../../localization/DirectionProvider';
import {enrichTokenListIconMeta} from '../../../../config/Wallet/tokenIconMeta';

const normalizeContractAddress = addr =>
  String(addr || '').trim().toLowerCase();

function buildTokenMatchKey(row) {
  const tokenAddr = normalizeContractAddress(row?.contractAddress);
  if (tokenAddr) {
    return `c:${tokenAddr}`;
  }
  return `s:${String(row?.currencySymbol || '').trim().toUpperCase()}`;
}

function buildWalletLookupMap(walletSlice = []) {
  const lookup = new Map();
  walletSlice.forEach(row => {
    lookup.set(buildTokenMatchKey(row), row);
  });
  return lookup;
}

/**
 * Always show full backend catalog in Manage Assets (multicoin + singlecoin).
 * Wallet slice only supplies enabled state and keys — never filters catalog out.
 */
const mergeCatalogWithWallet = (catalogRows, walletSlice) => {
  const walletLookup = buildWalletLookupMap(walletSlice || []);
  return (catalogRows || []).map(row => {
    const catalogItem = normalizeCatalogRow(row);
    if (!catalogItem) {
      return row;
    }
    const match = walletLookup.get(buildTokenMatchKey(catalogItem));
    if (!match) {
      return {...catalogItem, enabledStatus: false};
    }
    return {
      ...catalogItem,
      // Keep wallet-stored contract exactly as-is (TRON addresses are case-sensitive).
      contractAddress: match.contractAddress ?? catalogItem.contractAddress,
      mnemonic: match.mnemonic,
      privKey: match.privKey,
      walletaddress: match.walletaddress,
      path: match.path,
      publicKey: match.publicKey,
      enabledStatus: match.enabledStatus === true,
      isCustomToken: match.isCustomToken === true,
      imgUrl: catalogItem.imgUrl || match.imgUrl,
      capId: catalogItem.capId ?? match.capId,
    };
  });
};

/** Sync enabled flags from Redux wallet slice into list rows (no API refetch). */
const mergeEnabledFromWallet = (rows, walletSlice) => {
  if (!rows?.length || !walletSlice?.length) {
    return rows;
  }
  const walletLookup = buildWalletLookupMap(walletSlice);
  return rows.map(row => {
    const match = walletLookup.get(buildTokenMatchKey(row));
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
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const tokenListRef = useRef([]);

  const [addCustomTokenOptionVisible, setAddCustomTokenOptionVisible] =
    useState(false);

  const onChangeSearch = useCallback(query => {
    setSearchQuery(query);
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [assetFilter, setAssetFilter] = useState('all');

  const visibleTokenList = useMemo(() => {
    if (assetFilter === 'active') {
      return tokenList.filter(item => item?.enabledStatus === true);
    }
    return tokenList;
  }, [assetFilter, tokenList]);

  const activeAssetsCount = useMemo(
    () => tokenList.filter(item => item?.enabledStatus === true).length,
    [tokenList],
  );

  const filterdData = useMemo(() => {
    if (!searchQuery) {
      return visibleTokenList;
    }
    const textData = searchQuery.toUpperCase();
    return visibleTokenList.filter(item => {
      const itemData = (item.currencyName || '').toUpperCase();
      const itemData2 = (item?.currencySymbol || '').toUpperCase();
      return itemData.includes(textData) || itemData2.includes(textData);
    });
  }, [searchQuery, visibleTokenList]);

  const buildMergedTokenList = useCallback(currencyRows => {
    const idx = selectedWalletIndexRef.current;
    const slice = walletListRef.current[idx] || [];
    const catalogList = enrichTokenListIconMeta(
      mergeCatalogWithWallet(currencyRows, slice),
    );
    const catalogKeys = new Set(catalogList.map(item => buildTokenMatchKey(item)));
    const customOnly = enrichTokenListIconMeta(
      slice?.filter(item => {
        if (!item?.isCustomToken) {
          return false;
        }
        const key = buildTokenMatchKey(item);
        return !catalogKeys.has(key);
      }),
    );
    return [...catalogList, ...customOnly];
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

  const applyCatalogToList = useCallback(
    rows => {
      if (!Array.isArray(rows) || rows.length === 0) {
        return false;
      }
      const merged = buildMergedTokenList(rows);
      if (merged.length === 0) {
        return false;
      }
      tokenListRef.current = merged;
      setTokenList(merged);
      return true;
    },
    [buildMergedTokenList],
  );

  const loadScreenData = useCallback(
    async ({isPullRefresh = false} = {}) => {
      if (!isPullRefresh) {
        setIsLoading(true);
      }

      // Instant paint from in-memory cache (no network).
      const cachedRows = getCachedCatalogRows();
      if (!isPullRefresh && cachedRows.length > 0) {
        const applied = applyCatalogToList(cachedRows);
        if (applied) {
          // Show cached list immediately; refresh can continue in background.
          setHasLoaded(true);
          setIsLoading(false);
        }
      }

      const cacheWasStale = isCatalogCacheStale();
      const needsRefresh =
        isPullRefresh ||
        cacheWasStale ||
        tokenListRef.current.length === 0;

      resolveAddCustomVisible()
        .then(setAddCustomTokenOptionVisible)
        .catch(() => {});

      if (!needsRefresh) {
        setIsLoading(false);
        setHasLoaded(true);
        return;
      }

      if (isPullRefresh) {
        setRefreshing(true);
      }

      try {
        const tokenRes = await getTokenListApi({
          forceRefresh: isPullRefresh || cacheWasStale,
        });

        if (tokenRes?.status && Array.isArray(tokenRes.data)) {
          applyCatalogToList(tokenRes.data);
        }

        if (isPullRefresh) {
          const showAddCustom = await resolveAddCustomVisible();
          setAddCustomTokenOptionVisible(showAddCustom);
        }
      } catch (e) {
        console.log(e, 'err on loadScreenData');
      } finally {
        setIsLoading(false);
        setHasLoaded(true);
        setRefreshing(false);
      }
    },
    [applyCatalogToList, resolveAddCustomVisible],
  );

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

  const removeImportedToken = useCallback(
    tokenItem => {
      if (!tokenItem?.isCustomToken) {
        return;
      }
      Alert.alert(
        'Remove Token',
        `Remove ${tokenItem?.currencySymbol || 'this token'} from this wallet?`,
        [
          {text: 'Cancel', style: 'cancel'},
          {
            text: 'Remove',
            style: 'destructive',
            onPress: () => {
              const walletListCurrent = walletListRef.current;
              const idx = selectedWalletIndexRef.current;
              const slice = walletListCurrent[idx];
              if (!slice) {
                return;
              }

              const targetKey = buildTokenMatchKey(tokenItem);
              let nextSlice = slice.filter(row => row?._id !== tokenItem?._id);

              // Fallback removal for legacy rows with missing/mismatched _id.
              if (nextSlice.length === slice.length) {
                nextSlice = slice.filter(row => {
                  if (row?.isCustomToken !== true) {
                    return true;
                  }
                  return buildTokenMatchKey(row) !== targetKey;
                });
              }

              if (nextSlice.length === slice.length) {
                return;
              }

              const nextWallet = updateInnerArray(walletListCurrent, idx, nextSlice);
              dispatch(addWallet(nextWallet));

              // Rebuild visible list from cached catalog + updated wallet slice.
              const cachedRows = getCachedCatalogRows();
              if (cachedRows.length > 0) {
                applyCatalogToList(cachedRows);
              } else {
                setTokenList(prev =>
                  prev.filter(row => !(row?.isCustomToken && row?._id === tokenItem?._id)),
                );
              }
            },
          },
        ],
      );
    },
    [dispatch, applyCatalogToList],
  );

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

  const searchSurface =
    theme.theme === 'dark'
      ? Colors.INPUT_SURFACE_DARK
      : Colors.INPUT_SURFACE_LIGHT;
  const searchBorder =
    theme.theme === 'dark'
      ? Colors.INPUT_BORDER_DARK
      : Colors.INPUT_BORDER_LIGHT;
  const searchPlaceholder =
    theme.theme === 'dark' ? '#7F8A9E' : Colors.TextGrey;

  const listHeader = useMemo(
    () => (
      <View style={style.searchWrap}>
        <View style={style.searchInner}>
          <Search
            onChangeText={onChangeSearch}
            value={searchQuery}
            placeholder="Search assets"
            backgroundColor={searchSurface}
            borderColor={searchBorder}
            placeholderTextColor={searchPlaceholder}
            borderRadius={12}
            style={style.searchBar}
            inputStyle={style.searchInput}
          />
        </View>
        <View style={style.filterRow}>
          <View style={style.filterTabs}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={[
                style.filterTab,
                assetFilter === 'all' ? style.filterTabActive : null,
              ]}
              onPress={() => setAssetFilter('all')}>
              <Text
                style={[
                  style.filterTabText,
                  assetFilter === 'all' ? style.filterTabTextActive : null,
                ]}>
                All
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.8}
              style={[
                style.filterTab,
                assetFilter === 'active' ? style.filterTabActive : null,
              ]}
              onPress={() => setAssetFilter('active')}>
              <Text
                style={[
                  style.filterTabText,
                  assetFilter === 'active' ? style.filterTabTextActive : null,
                ]}>
                Active
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={style.assetCountLabel}>Active: {activeAssetsCount}</Text>
        </View>
      </View>
    ),
    [
      activeAssetsCount,
      assetFilter,
      onChangeSearch,
      searchQuery,
      searchBorder,
      searchPlaceholder,
      searchSurface,
      style.searchBar,
      style.searchInner,
      style.searchInput,
      style.searchWrap,
      style.filterRow,
      style.filterTabs,
      style.filterTab,
      style.filterTabActive,
      style.filterTabText,
      style.filterTabTextActive,
      style.assetCountLabel,
    ],
  );

  const listEmpty = useCallback(() => {
    if (isLoading || !hasLoaded) {
      return (
        <View style={style.initialLoaderWrap}>
          <ActivityIndicator color={Colors.PRIMARY} size="large" />
        </View>
      );
    }
    return (
      <View style={style.emptyWrap}>
        <Text style={style.emptyTitle}>No Assets Found !</Text>
      </View>
    );
  }, [hasLoaded, isLoading, style]);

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
            <View style={style.actionsWrap}>
              {item?.isCustomToken ? (
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={style.removeBtn}
                  onPress={() => removeImportedToken(item)}>
                  <Text style={style.removeBtnTxt}>Remove</Text>
                </TouchableOpacity>
              ) : null}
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
      </View>
    ),
    [style, theme, toggleFunction, removeImportedToken],
  );

  return (
      <View style={style.container}>
        <AppMainHeader
          name={'Manage Assets'}
          leftImage={'backMain'}
          rightImage={addCustomTokenOptionVisible ? 'AddTokens' : ''}
        />
        <FlatList
          data={isLoading && !hasLoaded ? [] : filterdData}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ListHeaderComponent={isLoading && !hasLoaded ? null : listHeader}
          ListEmptyComponent={listEmpty}
          contentContainerStyle={[
            style.contentContainer,
            style.listContent,
            (isLoading && !hasLoaded) || (filterdData.length === 0 && hasLoaded)
              ? style.listContentWhenEmpty
              : null,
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
              colors={[Colors.WHITE]}
            />
          }
        />
      </View>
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
    filterRow: {
      marginTop: 10,
      marginHorizontal: 16,
      flexDirection: rowDirection,
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    filterTabs: {
      flexDirection: rowDirection,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.theme === 'dark' ? Colors.INPUT_BORDER_DARK : '#D1D5DB',
      borderRadius: 10,
      overflow: 'hidden',
    },
    filterTab: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      backgroundColor:
        theme.theme === 'dark' ? Colors.INPUT_SURFACE_DARK : Colors.WHITE,
    },
    filterTabActive: {
      backgroundColor: theme.primary || Colors.PRIMARY,
    },
    filterTabText: {
      fontFamily: Fonts.semiBold,
      fontSize: 12,
      color: theme.text,
      textAlign,
    },
    filterTabTextActive: {
      color: Colors.WHITE,
    },
    assetCountLabel: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: Colors.GREY,
      textAlign,
    },
    searchBar: {
      borderWidth: 1,
      height: 48,
      paddingHorizontal: 4,
    },
    searchInput: {
      paddingStart: 12,
      paddingEnd: 12,
      minHeight: 48,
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
    initialLoaderWrap: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 320,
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
    actionsWrap: {
      flexDirection: rowDirection,
      alignItems: 'center',
      gap: 8,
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
    removeBtn: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: Colors.LIGHTRED,
      backgroundColor:
        theme.theme === 'dark' ? 'rgba(255,74,74,0.18)' : Colors.LIGHTRED,
    },
    removeBtnTxt: {
      fontSize: 11,
      color: Colors.RED,
      fontFamily: Fonts.semiBold,
      textAlign,
    },
  });
