import React, {useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {useTranslation} from 'react-i18next';
import themeContext from '../../../Global/Theme/themeContext';
import {Colors} from '../../../Global/Theme/Colors';
import Search from '../../../Global/Components/Search';
import isEmpty from '../../../Global/Helper/isEmpty';
import {Fonts} from '../../../assets/Fonts/Fonts';
import AppMainHeader from '../../../Global/Components/AppMainHeader';
import AppTouchable from '../../../Global/Components/AppTouchable';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {addValuestoArrofObj} from '../../../Global/Helper/HelperJSFunc';
import {CurrencyImages} from '../../../assets/Images/CurrencyImages';
import {addCurrencyDetails} from '../../../Redux/Actions/walletDetailsAction';
import {addTokenSearchHistory} from '../../../Redux/Actions/tokenSearchHistoryAction';
import {getTokenListApi} from './WalletTokens/Actions';
import {useDirection} from '../../../localization/DirectionProvider';
import {enrichTokenListIconMeta} from '../../../config/Wallet/tokenIconMeta';

const SEARCH_DEBOUNCE_MS = 280;
const MAX_SEARCH_RESULTS = 40;
const VIEWABLE_TOKEN_TYPES = ['BEP20', 'ERC20', 'TRC20'];

const toSearchHistoryEntry = item => ({
  currencySymbol: item?.currencySymbol,
  currencyName: item?.currencyName,
  tokenType: item?.tokenType,
  contractAddress: item?.contractAddress,
  imgUrl: item?.imgUrl,
  capId: item?.capId,
  decimal: item?.decimal,
  chainId: item?.chainId,
  evmType: item?.evmType,
  isCustomToken: item?.isCustomToken,
  fiatVal: item?.fiatVal,
  change: item?.change,
});

const buildDetailPayload = (item, walletArr) => {
  const inWallet = walletArr?.find(row => {
    if (String(item?.contractAddress || '').trim()) {
      return row?.contractAddress === item?.contractAddress;
    }
    return row?.currencySymbol === item?.currencySymbol;
  });

  if (inWallet) {
    return inWallet;
  }

  const filteredWallet =
    item?.tokenType === 'TRC20'
      ? walletArr?.filter(row => row?.tokenType === 'TRC20')
      : [];

  return {
    ...item,
    walletName: walletArr[0]?.walletName,
    walletType: walletArr[0]?.walletType,
    walletaddress: !isEmpty(filteredWallet)
      ? filteredWallet[0]?.walletaddress
      : walletArr[0]?.walletaddress,
    balance: 0,
    accurateBal: 0,
    enabledStatus: false,
  };
};

const SearchAll = () => {
  const theme = useContext(themeContext);
  const isDark = theme.theme === 'dark';
  const styles = useMemo(() => createStyles(theme, isDark), [theme, isDark]);
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {t} = useTranslation();
  const {rowDirection, textAlign, writingDirection, isRtl} = useDirection();

  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const recentTokens = useSelector(
    state => state.tokenSearchHistoryReducer?.recentTokens ?? [],
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogReady, setCatalogReady] = useState(false);
  const catalogRef = useRef([]);

  const walletRows = walletList[selectedWalletIndex] || [];

  const loadCatalog = useCallback(
    async (forceRefresh = false) => {
      setCatalogLoading(true);
      try {
        const {data, status} = await getTokenListApi({forceRefresh});
        if (!status || !Array.isArray(data)) {
          return;
        }
        const merged = enrichTokenListIconMeta(
          addValuestoArrofObj(data, walletRows),
        );
        const customArr = enrichTokenListIconMeta(
          walletRows.filter(item => item.isCustomToken),
        );
        catalogRef.current = [...merged, ...customArr];
        setCatalogReady(true);
      } finally {
        setCatalogLoading(false);
      }
    },
    [walletRows],
  );

  useFocusEffect(
    useCallback(() => {
      loadCatalog(false);
    }, [loadCatalog]),
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const isSearching = debouncedQuery.length > 0;

  const searchResults = useMemo(() => {
    if (!isSearching || !catalogReady) {
      return [];
    }
    const query = debouncedQuery.toUpperCase();
    const matches = catalogRef.current.filter(item => {
      const name = String(item?.currencyName || '').toUpperCase();
      const symbol = String(item?.currencySymbol || '').toUpperCase();
      return name.includes(query) || symbol.includes(query);
    });
    return matches.slice(0, MAX_SEARCH_RESULTS);
  }, [debouncedQuery, catalogReady, isSearching, catalogLoading]);

  const listData = isSearching ? searchResults : recentTokens;
  const showRecentHeader = !isSearching && recentTokens.length > 0;

  const openTokenDetails = item => {
    if (!VIEWABLE_TOKEN_TYPES.includes(item?.tokenType)) {
      return;
    }

    dispatch(addTokenSearchHistory(toSearchHistoryEntry(item)));
    dispatch(
      addCurrencyDetails(buildDetailPayload(item, walletRows)),
    );
    navigation.navigate('WalletHistory');
  };

  const renderTokenRow = ({item, isRecent = false}) => {
    const symbol = item?.currencySymbol || '';

    return (
      <AppTouchable
        onPress={() => openTokenDetails(item)}
        style={styles.searchRow}>
        <View style={[styles.searchRowInner, {flexDirection: rowDirection}]}>
          <View style={styles.searchIcon}>
            {CurrencyImages(
              item?.imgUrl || '',
              item?.tokenType,
              item?.currencySymbol,
              item?.capId,
            )}
          </View>
          <Text
            style={[styles.searchSymbol, {textAlign, writingDirection}]}
            numberOfLines={1}>
            {symbol}
          </Text>
          <Text
            style={[styles.searchDot, {writingDirection}]}
            numberOfLines={1}>
            ·
          </Text>
          <Text
            style={[styles.searchName, {textAlign, writingDirection}]}
            numberOfLines={1}>
            {item?.currencyName}
          </Text>
        </View>
        <Icon
          type={AppIcons.Feather}
          name={
            isRecent
              ? 'clock'
              : isRtl
              ? 'chevron-left'
              : 'chevron-right'
          }
          size={isRecent ? 14 : 16}
          color="#9CA3AF"
        />
      </AppTouchable>
    );
  };

  const renderListEmpty = () => {
    if (!isSearching) {
      return null;
    }

    if (catalogLoading && !catalogReady) {
      return (
        <View style={styles.inlineLoader}>
          <ActivityIndicator size="small" color={Colors.PRIMARY} />
        </View>
      );
    }

    return (
      <Text style={[styles.emptyText, {textAlign, writingDirection}]}>
        {t('marketScreen.noTokensFound')}
      </Text>
    );
  };

  const renderListHeader = () => {
    if (!showRecentHeader) {
      return null;
    }

    return (
      <Text style={[styles.sectionLabel, {textAlign, writingDirection}]}>
        {t('walletHome.recentSearches')}
      </Text>
    );
  };

  return (
    <>
      <SafeAreaView style={styles.safeTop} />
      <SafeAreaView style={styles.container}>
        <AppMainHeader
          name={t('walletHome.searchPlaceholder')}
          leftImage="backMain"
        />

        <View style={styles.searchWrap}>
          <Search
            placeholder={t('walletHome.searchPlaceholder')}
            onChangeText={setSearchQuery}
            value={searchQuery}
            backgroundColor={isDark ? theme.cardBackground : '#F3F5F9'}
            placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
            iconColor={isDark ? '#9CA3AF' : '#6B7280'}
            borderRadius={10}
            marginHorizontal={0}
            style={styles.searchBar}
          />
        </View>

        {(isSearching || recentTokens.length > 0) && (
          <FlatList
            data={listData}
            keyExtractor={(item, index) =>
              String(
                item?.contractAddress ||
                  item?.currencySymbol ||
                  item?.tokenType ||
                  index,
              )
            }
            renderItem={({item}) =>
              renderTokenRow({item, isRecent: !isSearching})
            }
            ListHeaderComponent={renderListHeader}
            ListEmptyComponent={renderListEmpty}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    </>
  );
};

export default SearchAll;

function createStyles(theme, isDark) {
  const border = isDark ? '#374151' : '#E5E7EB';
  const rowBg = isDark ? theme.PrimaryCardColor || '#0B2447' : '#FFFFFF';

  return StyleSheet.create({
    safeTop: {
      flex: 0,
      backgroundColor: Colors.PRIMARY,
    },
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    searchWrap: {
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 8,
    },
    searchBar: {
      borderWidth: 1,
      borderColor: border,
    },
    listContent: {
      paddingHorizontal: 16,
      paddingBottom: 24,
      flexGrow: 1,
    },
    sectionLabel: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: isDark ? '#9CA3AF' : '#6B7280',
      marginBottom: 8,
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    searchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 8,
      paddingHorizontal: 10,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: border,
      backgroundColor: rowBg,
      marginBottom: 6,
    },
    searchRowInner: {
      flex: 1,
      alignItems: 'center',
      minWidth: 0,
      marginEnd: 8,
    },
    searchIcon: {
      width: 24,
      height: 24,
      borderRadius: 12,
      overflow: 'hidden',
      marginEnd: 8,
    },
    searchSymbol: {
      fontFamily: Fonts.Bold,
      fontSize: 13,
      color: theme.text,
      maxWidth: 56,
    },
    searchDot: {
      fontFamily: Fonts.Medium,
      fontSize: 13,
      color: isDark ? '#6B7280' : '#9CA3AF',
      marginHorizontal: 4,
    },
    searchName: {
      flex: 1,
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: isDark ? '#9CA3AF' : '#6B7280',
    },
    inlineLoader: {
      alignItems: 'center',
      paddingVertical: 24,
    },
    emptyText: {
      fontFamily: Fonts.Medium,
      fontSize: 13,
      color: isDark ? '#9CA3AF' : '#6B7280',
      paddingVertical: 16,
    },
  });
}
