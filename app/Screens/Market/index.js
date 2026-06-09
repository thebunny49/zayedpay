import React, {useEffect, useMemo, useState, useCallback, useRef} from 'react';
import {
  FlatList,
  Image,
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
import NumberSkeleton from '../../Global/Components/NumberSkeleton';
import MarketListSkeleton from './Components/MarketListSkeleton';
import AppTouchable from '../../Global/Components/AppTouchable';
import {
  buildMarketDisplay,
  fetchCoinGeckoJson,
  formatCurrency,
  formatNumber,
  formatPercent,
  hasMarketDisplayValues,
} from './marketDataHelpers';
import {useDispatch, useSelector} from 'react-redux';
import {
  setMarketDetailCache,
  setMarketListCache,
} from '../../Redux/Actions/appCacheAction';
import {CACHE_TTL, isCacheFresh} from '../../Global/Helper/appCacheHelpers';

const COINGECKO_BASE_URL = 'https://api.coingecko.com/api/v3';
const LIST_VS_CURRENCY = 'usd';

const MarketDetailRow = ({label, value, loading, style}) => {
  const {rowDirection, textAlign, writingDirection, valueTextAlign, numericWritingDirection} =
    useDirection();

  return (
    <View style={[marketDetailStyles.row, {flexDirection: rowDirection}, style]}>
      <Text style={[marketDetailStyles.label, {textAlign, writingDirection}]}>
        {label}
      </Text>
      {loading ? (
        <NumberSkeleton size="small" width={80} />
      ) : (
        <Text
          style={[
            marketDetailStyles.value,
            {textAlign: valueTextAlign, writingDirection: numericWritingDirection},
          ]}>
          {value}
        </Text>
      )}
    </View>
  );
};

const Market = () => {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const marketCache = useSelector(state => state.appCacheReducer.market);
  const {t} = useTranslation();
  const {
    rowDirection,
    textAlign,
    isRtl,
    writingDirection,
    valueTextAlign,
    numericWritingDirection,
  } = useDirection();

  const [tokens, setTokens] = useState([]);
  const [selectedTokenId, setSelectedTokenId] = useState(null);
  const [selectedTokenInfo, setSelectedTokenInfo] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const detailRequestRef = useRef(0);

  const selectedToken = useMemo(
    () => tokens.find(item => item.id === selectedTokenId) || null,
    [selectedTokenId, tokens],
  );

  const marketDisplay = useMemo(
    () => buildMarketDisplay(selectedToken, selectedTokenInfo),
    [selectedToken, selectedTokenInfo],
  );

  const hasListMarketData = hasMarketDisplayValues(
    buildMarketDisplay(selectedToken, null),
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
      if (!prev && safeResult.length > 0) {
        return safeResult[0].id;
      }
      if (prev && safeResult.some(item => item.id === prev)) {
        return prev;
      }
      return safeResult[0]?.id ?? prev;
    });
  }, []);

  const fetchTokenList = useCallback(
    async ({background = false} = {}) => {
      if (!background) {
        setLoadingList(marketCache.list.length === 0);
      }
      try {
        const result = await fetchCoinGeckoJson(
          `${COINGECKO_BASE_URL}/coins/markets?vs_currency=${LIST_VS_CURRENCY}&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=24h`,
        );
        const safeResult = Array.isArray(result) ? result : [];
        applyTokenList(safeResult);
        dispatch(setMarketListCache(safeResult));
      } catch (e) {
        console.log('Market token list error', e);
        if (!background && marketCache.list.length === 0) {
          setTokens([]);
        }
      } finally {
        setLoadingList(false);
        setRefreshing(false);
      }
    },
    [applyTokenList, dispatch, marketCache.list.length],
  );

  const fetchTokenInfo = useCallback(
    async (tokenId, {background = false} = {}) => {
      if (!tokenId) {
        return;
      }
      const cached = marketCache.detailsByTokenId[tokenId];
      if (
        cached?.data &&
        isCacheFresh(cached.fetchedAt, CACHE_TTL.MARKET_DETAIL)
      ) {
        setSelectedTokenInfo(cached.data);
        setLoadingInfo(false);
        return;
      }
      if (cached?.data && background) {
        setSelectedTokenInfo(cached.data);
      }

      const requestId = ++detailRequestRef.current;
      if (!background) {
        setLoadingInfo(true);
      }
      try {
        const result = await fetchCoinGeckoJson(
          `${COINGECKO_BASE_URL}/coins/${tokenId}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`,
        );
        if (requestId !== detailRequestRef.current) {
          return;
        }
        setSelectedTokenInfo(result);
        dispatch(setMarketDetailCache(tokenId, result));
      } catch (e) {
        console.log('Market token info error', e);
        if (requestId === detailRequestRef.current && !cached?.data) {
          setSelectedTokenInfo(null);
        }
      } finally {
        if (requestId === detailRequestRef.current) {
          setLoadingInfo(false);
        }
      }
    },
    [dispatch, marketCache.detailsByTokenId],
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

  // Stagger detail fetch after list loads to reduce CoinGecko rate-limit failures on some devices.
  useEffect(() => {
    if (!selectedTokenId || loadingList) {
      return;
    }
    const timer = setTimeout(() => {
      fetchTokenInfo(selectedTokenId);
    }, 350);
    return () => clearTimeout(timer);
  }, [selectedTokenId, loadingList, fetchTokenInfo]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTokenList({background: false});
    if (selectedTokenId) {
      fetchTokenInfo(selectedTokenId, {background: false});
    }
  };

  const showDetailLoading = loadingInfo && !hasListMarketData;
  const selectedChange24h = marketDisplay.change24h ?? 0;

  const renderTokenItem = ({item}) => {
    const isSelected = item.id === selectedTokenId;
    const change24h = item?.price_change_percentage_24h ?? 0;
    return (
      <AppTouchable
        onPress={() => setSelectedTokenId(item.id)}
        style={[
          styles.tokenRow,
          isSelected && styles.tokenRowSelected,
          {flexDirection: rowDirection, overflow: 'hidden'},
        ]}>
        <View style={[styles.tokenMainLeft, {flexDirection: rowDirection}]}>
          <Image source={{uri: item?.image}} style={styles.tokenIcon} />
          <View style={styles.tokenNameWrap}>
            <Text style={[styles.tokenName, {textAlign, writingDirection}]}>
              {item?.name || '-'}
            </Text>
            <Text
              style={[styles.tokenSymbol, {textAlign, writingDirection: 'ltr'}]}>
              {(item?.symbol || '').toUpperCase()}
            </Text>
          </View>
        </View>
        <View
          style={[styles.tokenMainRight, isRtl && styles.tokenMainRightRtl]}>
          <Text
            style={[
              styles.tokenPrice,
              {textAlign: valueTextAlign, writingDirection: numericWritingDirection},
            ]}>
            {formatCurrency(item?.current_price)}
          </Text>
          <Text
            style={[
              styles.tokenChange,
              change24h >= 0 ? styles.positiveText : styles.negativeText,
              {textAlign: valueTextAlign, writingDirection: numericWritingDirection},
            ]}>
            {formatPercent(change24h)}
          </Text>
        </View>
      </AppTouchable>
    );
  };

  return (
    <View style={styles.screen}>
      <AppMainHeader name={t('marketScreen.title')} leftImage={'backMain'} />
      <View style={styles.container}>
        <View style={styles.searchWrap}>
          <Search
            value={query}
            onChangeText={setQuery}
            placeholder={t('marketScreen.searchPlaceholder')}
            backgroundColor="#FFFFFF"
            placeholderTextColor="#9CA3AF"
            iconColor="#6B7280"
            borderColor="#D6DEE8"
            borderRadius={14}
            elevation={0}
            color="#111827"
            style={styles.searchBarSurface}
          />
        </View>

        {selectedToken && (
          <View style={styles.infoCard}>
            <View style={[styles.infoHeader, {flexDirection: rowDirection}]}>
              <View
                style={[styles.infoHeaderLeft, {flexDirection: rowDirection}]}>
                <Image
                  source={{uri: selectedToken?.image}}
                  style={styles.infoTokenIcon}
                />
                <View>
                  <Text style={[styles.infoTitle, {textAlign, writingDirection}]}>
                    {selectedToken?.name || '-'}
                  </Text>
                  <Text
                    style={[styles.infoSubTitle, {textAlign, writingDirection: 'ltr'}]}>
                    {(selectedToken?.symbol || '').toUpperCase()}
                  </Text>
                </View>
              </View>
              {showDetailLoading ? (
                <NumberSkeleton size="chip" width={64} />
              ) : (
                <Text
                  style={[
                    styles.infoChangeChip,
                    selectedChange24h >= 0
                      ? styles.chipPositive
                      : styles.chipNegative,
                    {writingDirection: 'ltr', textAlign: 'center'},
                  ]}>
                  {formatPercent(selectedChange24h)}
                </Text>
              )}
            </View>

            {showDetailLoading ? (
              <NumberSkeleton
                size="hero"
                width={140}
                height={26}
                style={styles.currentPriceSkeleton}
              />
            ) : (
              <Text
                style={[
                  styles.currentPriceText,
                  {textAlign, writingDirection: 'ltr'},
                ]}>
                {formatCurrency(marketDisplay.currentPrice)}
              </Text>
            )}

            <MarketDetailRow
              label={t('marketScreen.currentPrice')}
              value={formatCurrency(marketDisplay.currentPrice)}
              loading={showDetailLoading}
              style={styles.infoRowBorder}
            />
            <MarketDetailRow
              label={t('marketScreen.marketCap')}
              value={`$${formatNumber(marketDisplay.marketCap)}`}
              loading={showDetailLoading}
              style={styles.infoRowBorder}
            />
            <MarketDetailRow
              label={t('marketScreen.volume24h')}
              value={`$${formatNumber(marketDisplay.volume24h)}`}
              loading={showDetailLoading}
              style={styles.infoRowBorder}
            />
            <MarketDetailRow
              label={t('marketScreen.circulatingSupply')}
              value={formatNumber(marketDisplay.circulatingSupply)}
              loading={showDetailLoading}
              style={styles.infoRowBorder}
            />
            <MarketDetailRow
              label={t('marketScreen.allTimeHigh')}
              value={formatCurrency(marketDisplay.ath)}
              loading={showDetailLoading}
              style={styles.infoRowBorder}
            />
            <MarketDetailRow
              label={t('marketScreen.marketCapRank')}
              value={
                marketDisplay.rank != null && marketDisplay.rank !== ''
                  ? `#${marketDisplay.rank}`
                  : '-'
              }
              loading={showDetailLoading}
              style={styles.infoRowBorder}
            />
          </View>
        )}

        {loadingList ? (
          <MarketListSkeleton />
        ) : (
          <FlatList
            data={filteredTokens}
            keyExtractor={item => item.id}
            renderItem={renderTokenItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.listContent,
              {paddingBottom: getTabBarClearance(insets)},
            ]}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            ListHeaderComponent={
              <Text style={[styles.listTitle, {textAlign, writingDirection}]}>
                {t('marketScreen.allTokens')}
              </Text>
            }
            ListEmptyComponent={
              <Text style={[styles.emptyText, {textAlign, writingDirection}]}>
                {t('marketScreen.noTokensFound')}
              </Text>
            }
          />
        )}
      </View>
    </View>
  );
};

export default Market;

const marketDetailStyles = StyleSheet.create({
  row: {
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  label: {
    fontFamily: Fonts.Regular,
    color: '#6B7280',
    fontSize: 12,
    flex: 1,
  },
  value: {
    fontFamily: Fonts.Bold,
    fontSize: 12,
    maxWidth: '58%',
  },
});

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  container: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 4,
  },
  searchWrap: {
    marginTop: 10,
    marginBottom: 10,
  },
  searchBarSurface: {
    borderWidth: 1,
    borderColor: '#D6DEE8',
  },
  infoCard: {
    borderWidth: 1,
    borderColor: '#D2E4FA',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    padding: 14,
    marginBottom: 10,
    shadowColor: '#111827',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 3},
    elevation: 2,
  },
  infoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoTokenIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginEnd: 8,
  },
  infoTitle: {
    color: '#111827',
    fontSize: 16,
    fontFamily: Fonts.Bold,
  },
  infoSubTitle: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 2,
    fontFamily: Fonts.Medium,
  },
  infoChangeChip: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: Fonts.Bold,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chipPositive: {
    backgroundColor: '#16A34A',
  },
  chipNegative: {
    backgroundColor: '#DC2626',
  },
  currentPriceText: {
    color: '#124A9E',
    fontFamily: Fonts.Bold,
    fontSize: 28 / 2,
    marginBottom: 4,
  },
  currentPriceSkeleton: {
    marginBottom: 8,
  },
  infoRowBorder: {
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F7',
    paddingTop: 6,
  },
  listContent: {
    paddingBottom: 0,
  },
  listTitle: {
    marginBottom: 8,
    marginTop: 4,
    color: '#1F2937',
    fontFamily: Fonts.Bold,
    fontSize: 14,
  },
  tokenRow: {
    borderWidth: 1,
    borderColor: '#E3E8EF',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    shadowColor: '#111827',
    shadowOpacity: 0.03,
    shadowRadius: 5,
    shadowOffset: {width: 0, height: 2},
    elevation: 1,
  },
  tokenRowSelected: {
    borderColor: '#66A8F4',
    backgroundColor: '#EEF6FF',
  },
  tokenMainLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginEnd: 8,
  },
  tokenIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginEnd: 8,
  },
  tokenNameWrap: {
    flex: 1,
  },
  tokenName: {
    color: '#111827',
    fontSize: 14,
    fontFamily: Fonts.Bold,
  },
  tokenSymbol: {
    color: '#6B7280',
    fontSize: 11,
    marginTop: 1,
    fontFamily: Fonts.Medium,
  },
  tokenMainRight: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  tokenMainRightRtl: {
    alignItems: 'flex-start',
  },
  tokenPrice: {
    color: '#111827',
    fontSize: 13,
    fontFamily: Fonts.Bold,
  },
  tokenChange: {
    marginTop: 2,
    fontSize: 11,
    fontFamily: Fonts.Bold,
  },
  positiveText: {
    color: '#16A34A',
  },
  negativeText: {
    color: '#DC2626',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#9CA3AF',
    fontFamily: Fonts.Medium,
  },
});
