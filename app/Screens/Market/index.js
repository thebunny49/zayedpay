import React, {useEffect, useMemo, useState, useCallback} from 'react';
import {
  FlatList,
  Image,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {Fonts} from '../../assets/Fonts/Fonts';
import {Colors} from '../../Global/Theme/Colors';
import AppMainHeader from '../../Global/Components/AppMainHeader';
import Search from '../../Global/Components/Search';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../localization/DirectionProvider';
import NumberSkeleton from '../../Global/Components/NumberSkeleton';
import MarketListSkeleton from './Components/MarketListSkeleton';

const COINGECKO_BASE_URL = 'https://api.coingecko.com/api/v3';
const LIST_VS_CURRENCY = 'usd';

const formatNumber = value => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return '0';
  }
  return numeric.toLocaleString('en-US');
};

const formatCurrency = value => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return '$0.00';
  }
  if (numeric < 1) {
    return `$${numeric.toFixed(6)}`;
  }
  return `$${numeric.toLocaleString('en-US', {
    maximumFractionDigits: 2,
  })}`;
};

const formatPercent = value => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return '0.00%';
  }
  return `${numeric >= 0 ? '+' : ''}${numeric.toFixed(2)}%`;
};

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

  const selectedToken = useMemo(
    () => tokens.find(item => item.id === selectedTokenId) || null,
    [selectedTokenId, tokens],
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

  const fetchTokenList = useCallback(async () => {
    try {
      const response = await fetch(
        `${COINGECKO_BASE_URL}/coins/markets?vs_currency=${LIST_VS_CURRENCY}&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=24h`,
      );
      const result = await response.json();
      const safeResult = Array.isArray(result) ? result : [];
      setTokens(safeResult);
      if (!selectedTokenId && safeResult.length > 0) {
        setSelectedTokenId(safeResult[0].id);
      } else if (selectedTokenId) {
        const exists = safeResult.some(item => item.id === selectedTokenId);
        if (!exists && safeResult.length > 0) {
          setSelectedTokenId(safeResult[0].id);
        }
      }
    } catch (e) {
      console.log('Market token list error', e);
      setTokens([]);
    } finally {
      setLoadingList(false);
      setRefreshing(false);
    }
  }, [selectedTokenId]);

  const fetchTokenInfo = useCallback(async tokenId => {
    if (!tokenId) {
      return;
    }
    setLoadingInfo(true);
    try {
      const response = await fetch(
        `${COINGECKO_BASE_URL}/coins/${tokenId}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`,
      );
      const result = await response.json();
      setSelectedTokenInfo(result);
    } catch (e) {
      console.log('Market token info error', e);
      setSelectedTokenInfo(null);
    } finally {
      setLoadingInfo(false);
    }
  }, []);

  useEffect(() => {
    fetchTokenList();
  }, [fetchTokenList]);

  useEffect(() => {
    if (selectedTokenId) {
      fetchTokenInfo(selectedTokenId);
    }
  }, [selectedTokenId, fetchTokenInfo]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTokenList();
    if (selectedTokenId) {
      fetchTokenInfo(selectedTokenId);
    }
  };

  const renderTokenItem = ({item}) => {
    const isSelected = item.id === selectedTokenId;
    const change24h = item?.price_change_percentage_24h ?? 0;
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => setSelectedTokenId(item.id)}
        style={[
          styles.tokenRow,
          isSelected && styles.tokenRowSelected,
          {flexDirection: rowDirection},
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
      </TouchableOpacity>
    );
  };

  const marketData = selectedTokenInfo?.market_data || {};
  const selectedChange24h = marketData?.price_change_percentage_24h ?? 0;

  return (
    <>
      <SafeAreaView style={styles.topInset} />
      <AppMainHeader name={t('marketScreen.title')} leftImage={'backMain'} />
      <SafeAreaView style={[styles.container]}>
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
              {loadingInfo ? (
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

            {loadingInfo ? (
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
                {formatCurrency(marketData?.current_price?.usd)}
              </Text>
            )}

            <MarketDetailRow
              label={t('marketScreen.currentPrice')}
              value={formatCurrency(marketData?.current_price?.usd)}
              loading={loadingInfo}
              style={styles.infoRowBorder}
            />
            <MarketDetailRow
              label={t('marketScreen.marketCap')}
              value={`$${formatNumber(marketData?.market_cap?.usd)}`}
              loading={loadingInfo}
              style={styles.infoRowBorder}
            />
            <MarketDetailRow
              label={t('marketScreen.volume24h')}
              value={`$${formatNumber(marketData?.total_volume?.usd)}`}
              loading={loadingInfo}
              style={styles.infoRowBorder}
            />
            <MarketDetailRow
              label={t('marketScreen.circulatingSupply')}
              value={formatNumber(marketData?.circulating_supply)}
              loading={loadingInfo}
              style={styles.infoRowBorder}
            />
            <MarketDetailRow
              label={t('marketScreen.allTimeHigh')}
              value={formatCurrency(marketData?.ath?.usd)}
              loading={loadingInfo}
              style={styles.infoRowBorder}
            />
            <MarketDetailRow
              label={t('marketScreen.marketCapRank')}
              value={`#${selectedTokenInfo?.market_cap_rank || '-'}`}
              loading={loadingInfo}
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
            contentContainerStyle={styles.listContent}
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
      </SafeAreaView>
    </>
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
  container: {
    flex: 1,
    // backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    paddingTop: 4,
  },
  topInset: {
    flex: 0,
    backgroundColor: Colors.PRIMARY,
  },
  searchWrap: {
    marginTop: 10,
    marginBottom: 10,
  },
  searchBarSurface: {
    borderWidth: 1,
    borderColor: '#D6DEE8',
  },
  infoLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLoadingText: {
    marginStart: 8,
    color: '#6B7280',
    fontSize: 12,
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
    paddingBottom: 120,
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
  loaderWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#9CA3AF',
    fontFamily: Fonts.Medium,
  },
});
