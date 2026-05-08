import React, {useEffect, useMemo, useState, useCallback, useContext} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {Fonts} from '../../assets/Fonts/Fonts';
import themeContext from '../../Global/Theme/themeContext';
import {Colors} from '../../Global/Theme/Colors';
import AppMainHeader from '../../Global/Components/AppMainHeader';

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

const InfoRow = ({label, value}) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const Market = () => {
  const theme = useContext(themeContext);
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
        style={[styles.tokenRow, isSelected && styles.tokenRowSelected]}>
        <View style={styles.tokenMainLeft}>
          <Image source={{uri: item?.image}} style={styles.tokenIcon} />
          <View style={styles.tokenNameWrap}>
            <Text style={styles.tokenName}>{item?.name || '-'}</Text>
            <Text style={styles.tokenSymbol}>{(item?.symbol || '').toUpperCase()}</Text>
          </View>
        </View>
        <View style={styles.tokenMainRight}>
          <Text style={styles.tokenPrice}>{formatCurrency(item?.current_price)}</Text>
          <Text
            style={[
              styles.tokenChange,
              change24h >= 0 ? styles.positiveText : styles.negativeText,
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
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: Colors.PRIMARY,
        }}
      />
        <AppMainHeader name={'Market'} leftImage={'backMain'} />
      <SafeAreaView style={[styles.container]}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search token by name or symbol"
          placeholderTextColor="#9CA3AF"
          style={styles.searchInput}
        />

        {loadingInfo && (
          <View style={styles.infoLoadingRow}>
            <ActivityIndicator size="small" color="#0459BA" />
            <Text style={styles.infoLoadingText}>Loading market info...</Text>
          </View>
        )}

        {selectedToken && (
          <View style={styles.infoCard}>
            <View style={styles.infoHeader}>
              <View style={styles.infoHeaderLeft}>
                <Image source={{uri: selectedToken?.image}} style={styles.infoTokenIcon} />
                <View>
                  <Text style={styles.infoTitle}>{selectedToken?.name || '-'}</Text>
                  <Text style={styles.infoSubTitle}>
                    {(selectedToken?.symbol || '').toUpperCase()}
                  </Text>
                </View>
              </View>
              <Text
                style={[
                  styles.infoChangeChip,
                  selectedChange24h >= 0 ? styles.chipPositive : styles.chipNegative,
                ]}>
                {formatPercent(selectedChange24h)}
              </Text>
            </View>

            <Text style={styles.currentPriceText}>
              {formatCurrency(marketData?.current_price?.usd)}
            </Text>

            <InfoRow
              label="Current Price"
              value={formatCurrency(marketData?.current_price?.usd)}
            />
            <InfoRow label="Market Cap" value={`$${formatNumber(marketData?.market_cap?.usd)}`} />
            <InfoRow
              label="24h Volume"
              value={`$${formatNumber(marketData?.total_volume?.usd)}`}
            />
            <InfoRow
              label="Circulating Supply"
              value={formatNumber(marketData?.circulating_supply)}
            />
            <InfoRow label="All Time High" value={formatCurrency(marketData?.ath?.usd)} />
            <InfoRow
              label="Market Cap Rank"
              value={`#${selectedTokenInfo?.market_cap_rank || '-'}`}
            />
          </View>
        )}

        {loadingList ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color="#0459BA" />
          </View>
        ) : (
          <FlatList
            data={filteredTokens}
            keyExtractor={item => item.id}
            renderItem={renderTokenItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListHeaderComponent={<Text style={styles.listTitle}>All Tokens</Text>}
            ListEmptyComponent={<Text style={styles.emptyText}>No tokens found</Text>}
          />
        )}
      </SafeAreaView>
    </>
  );
};

export default Market;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    paddingTop: 4,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#D6DEE8',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: '#111827',
    marginBottom: 10,
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    fontFamily: Fonts.Medium,
  },
  infoLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLoadingText: {
    marginLeft: 8,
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
    marginRight: 8,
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
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F7',
    paddingTop: 6,
  },
  infoLabel: {
    color: '#4B5563',
    fontSize: 13,
    fontFamily: Fonts.Medium,
  },
  infoValue: {
    color: '#111827',
    fontSize: 13,
    fontFamily: Fonts.Bold,
    marginLeft: 8,
    maxWidth: '58%',
    textAlign: 'right',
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
    marginRight: 8,
  },
  tokenIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 8,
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