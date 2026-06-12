import React, {useEffect, useMemo, useState, useCallback} from 'react';
import {
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {getTabBarClearance} from '../../Navigations/BottomTab/tabBarLayout';
import {Fonts} from '../../assets/Fonts/Fonts';
import {Colors} from '../../Global/Theme/Colors';
import AppMainHeader from '../../Global/Components/AppMainHeader';
import Search from '../../Global/Components/Search';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../localization/DirectionProvider';
import MarketListSkeleton from './Components/MarketListSkeleton';
import MarketDetailPanel from './Components/MarketDetailPanel';
import MarketTokenRow, {
  MARKET_TOKEN_ROW_HEIGHT,
} from './Components/MarketTokenRow';
import {
  buildMarketDisplay,
  COINGECKO_MARKETS_URL,
  fetchCoinGeckoJson,
} from './marketDataHelpers';
import {useDispatch, useSelector} from 'react-redux';
import {setMarketListCache} from '../../Redux/Actions/appCacheAction';
import {CACHE_TTL, isCacheFresh} from '../../Global/Helper/appCacheHelpers';

const Market = () => {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const marketCache = useSelector(state => state.appCacheReducer.market);
  const {t} = useTranslation();
  const {textAlign, writingDirection} = useDirection();

  const [tokens, setTokens] = useState(() =>
    marketCache.list?.length > 0 ? marketCache.list : [],
  );
  const [selectedTokenId, setSelectedTokenId] = useState(null);
  const [detailExpanded, setDetailExpanded] = useState(false);
  const [loadingList, setLoadingList] = useState(
    () => marketCache.list.length === 0,
  );
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');

  const selectedToken = useMemo(() => {
    if (!selectedTokenId) {
      return null;
    }
    return tokens.find(item => item.id === selectedTokenId) || null;
  }, [selectedTokenId, tokens]);

  // List endpoint already includes price, cap, volume, ATH, rank — no second API call.
  const marketDisplay = useMemo(
    () => buildMarketDisplay(selectedToken, null),
    [selectedToken],
  );

  const filteredTokens = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) {
      return tokens;
    }
    return tokens.filter(item => {
      const name = item?.name?.toLowerCase() || '';
      const symbol = item?.symbol?.toLowerCase() || '';
      return name.includes(search) || symbol.includes(search);
    });
  }, [query, tokens]);

  const applyTokenList = useCallback(safeResult => {
    setTokens(safeResult);
    setSelectedTokenId(prev => {
      if (prev && safeResult.some(item => item.id === prev)) {
        return prev;
      }
      return null;
    });
  }, []);

  const fetchTokenList = useCallback(
    async ({background = false} = {}) => {
      if (!background) {
        setLoadingList(tokens.length === 0 && marketCache.list.length === 0);
      }
      try {
        const result = await fetchCoinGeckoJson(COINGECKO_MARKETS_URL);
        const safeResult = Array.isArray(result) ? result : [];
        applyTokenList(safeResult);
        dispatch(setMarketListCache(safeResult));
      } catch (e) {
        console.log('Market token list error', e);
        if (!background && tokens.length === 0 && marketCache.list.length === 0) {
          setTokens([]);
        }
      } finally {
        setLoadingList(false);
        setRefreshing(false);
      }
    },
    [applyTokenList, dispatch, marketCache.list.length, tokens.length],
  );

  useEffect(() => {
    const cachedList = marketCache.list;
    if (cachedList.length > 0) {
      applyTokenList(cachedList);
      setLoadingList(false);
      if (isCacheFresh(marketCache.listFetchedAt, CACHE_TTL.MARKET_LIST)) {
        return;
      }
      fetchTokenList({background: true});
      return;
    }
    fetchTokenList({background: false});
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTokenList({background: false});
  };

  const onTokenPress = useCallback(tokenId => {
    const isSameToken = tokenId === selectedTokenId;
    setSelectedTokenId(tokenId);
    setDetailExpanded(isSameToken ? prev => !prev : false);
  }, [selectedTokenId]);

  const resultLabel = query.trim()
    ? t('marketScreen.searchResults', {count: filteredTokens.length})
    : t('marketScreen.tokenCount', {count: filteredTokens.length});

  const renderTokenItem = useCallback(
    ({item}) => (
      <MarketTokenRow
        item={item}
        isSelected={item.id === selectedTokenId}
        onPress={onTokenPress}
      />
    ),
    [onTokenPress, selectedTokenId],
  );

  const getItemLayout = useCallback(
    (_, index) => ({
      length: MARKET_TOKEN_ROW_HEIGHT,
      offset: MARKET_TOKEN_ROW_HEIGHT * index,
      index,
    }),
    [],
  );

  const keyExtractor = useCallback(item => item.id, []);

  return (
    <View style={styles.screen}>
      <AppMainHeader name={t('marketScreen.title')} leftImage={'backMain'} />

      <View style={styles.searchWrap}>
        <Search
          value={query}
          onChangeText={setQuery}
          placeholder={t('marketScreen.searchPlaceholder')}
          backgroundColor="#FFFFFF"
          placeholderTextColor="#94A3B8"
          iconColor="#64748B"
          borderColor="#E2E8F0"
          borderRadius={14}
          elevation={0}
          color="#111827"
          style={styles.searchBarSurface}
        />
      </View>

      {loadingList ? (
        <MarketListSkeleton />
      ) : (
        <>
          {selectedToken ? (
            <View style={styles.detailWrap}>
              <MarketDetailPanel
                token={selectedToken}
                display={marketDisplay}
                loading={false}
                statsLoading={false}
                expanded={detailExpanded}
                onToggleExpand={() => setDetailExpanded(prev => !prev)}
                t={t}
              />
            </View>
          ) : (
            <View style={styles.hintWrap}>
              <Text style={[styles.hintText, {textAlign, writingDirection}]}>
                {t('marketScreen.selectTokenHint')}
              </Text>
            </View>
          )}

          <Text style={[styles.listMeta, {textAlign, writingDirection}]}>
            {resultLabel}
          </Text>

          <FlatList
            data={filteredTokens}
            keyExtractor={keyExtractor}
            renderItem={renderTokenItem}
            getItemLayout={getItemLayout}
            initialNumToRender={14}
            maxToRenderPerBatch={10}
            windowSize={8}
            removeClippedSubviews={Platform.OS === 'android'}
            showsVerticalScrollIndicator={false}
            style={styles.list}
            contentContainerStyle={[
              styles.listContent,
              {paddingBottom: getTabBarClearance(insets)},
            ]}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            ListEmptyComponent={
              <Text style={[styles.emptyText, {textAlign, writingDirection}]}>
                {t('marketScreen.noTokensFound')}
              </Text>
            }
          />
        </>
      )}
    </View>
  );
};

export default Market;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  searchWrap: {
    marginTop: 8,
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  searchBarSurface: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  detailWrap: {
    paddingHorizontal: 16,
  },
  hintWrap: {
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#EEF4FF',
    borderWidth: 1,
    borderColor: '#D6E4FF',
  },
  hintText: {
    fontFamily: Fonts.Medium,
    fontSize: 13,
    color: Colors.PRIMARY,
    lineHeight: 18,
  },
  listMeta: {
    marginHorizontal: 16,
    marginBottom: 8,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: '#64748B',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 24,
    color: '#94A3B8',
    fontFamily: Fonts.Medium,
  },
});
