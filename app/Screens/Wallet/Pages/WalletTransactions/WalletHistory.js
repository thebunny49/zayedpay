import React, {useCallback, useContext, useEffect, useRef, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  TouchableWithoutFeedback,
  StyleSheet,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import moment from 'moment';
import {useDispatch, useSelector} from 'react-redux';
import axios from 'axios';
import {useFocusEffect} from '@react-navigation/native';
import {addCurrencyDetails} from '../../../../Redux/Actions/walletDetailsAction';
import {getCoingeckoIdForSymbol} from '../../../../config/Wallet/CoingeckoIds';
import {
  fetchWalletBalances,
  parseTokenFiatPrice,
  parseTokenChangePercent,
  formatToken24hChange,
} from '../../../../Global/Helper/walletBalanceFetch';
import {ACTIVITY_TX_LIMIT} from '../../../../Global/Helper/walletActivityFetch';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppMainHeader from '../../../../Global/Components/AppMainHeader';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import {CurrencyImages} from '../../../../assets/Images/CurrencyImages';
import {getWalletTransactions} from '../../../../BlockChainActions/EVMActions';
import {getBTCHistory} from '../../../../BlockChainActions/BTCActions';
import {ExplorerUrlApi} from '../../../../api/Actions';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {WalletConstants} from '../../../../config/Wallet/WalletConstants';
import WalletHistorySkletonLoader from '../../Components/WalletHistorySkeletoLoader';
import TradingViewPriceChart from '../../Components/TradingViewPriceChart';
import {useDirection} from '../../../../localization/DirectionProvider';
import {DetailRow} from '../../../../localization/primitives';
import {useTranslation} from 'react-i18next';

const WalletHistory = props => {
  const {t} = useTranslation();
  //theme config
  const theme = useContext(themeContext);
  const {
    rowDirection,
    textAlign,
    isRtl,
    writingDirection,
    valueTextAlign,
    numericWritingDirection,
  } = useDirection();
  const dateTextAlign = valueTextAlign;
  const dispatch = useDispatch();

  //redux
  const walletDetailsFromRedux = useSelector(
    state => state.walletDetailReducer.currencyList,
  );
  const defaultCurrencyRedux = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );

  const [transactionList, setTransactionList] = useState([]);
  const [fiatSymbol, setFiatSymbol] = useState(0);
  const [isLoading, loader] = useState(false);
  const [transData, setTransData] = useState({});
  const [explorerUrl, setExplorerUrl] = useState([]);
  const [ethUrl, setETHUrl] = useState('');
  const [bnbUrl, setBNBUrl] = useState('');
  const [selectedRange, setSelectedRange] = useState('1D');
  const [marketPrice, setMarketPrice] = useState(null);
  const [change24h, setChange24h] = useState(null);
  const [tokenDetail, setTokenDetail] = useState(walletDetailsFromRedux);
  const walletDetailsRef = useRef(walletDetailsFromRedux);

  const activeToken = tokenDetail || walletDetailsFromRedux;

  useEffect(() => {
    walletDetailsRef.current = walletDetailsFromRedux;
  }, [walletDetailsFromRedux]);

  const findRefreshedToken = useCallback((list, token) => {
    if (!Array.isArray(list) || !token) {
      return null;
    }
    if (token._id != null) {
      const byId = list.find(row => row._id === token._id);
      if (byId) {
        return byId;
      }
    }
    const contract = String(token.contractAddress || '').toLowerCase();
    const symbol = String(token.currencySymbol || '').toUpperCase();
    return (
      list.find(
        row =>
          String(row.contractAddress || '').toLowerCase() === contract &&
          String(row.currencySymbol || '').toUpperCase() === symbol,
      ) || list[0]
    );
  }, []);

  const refreshTokenSnapshot = useCallback(async () => {
    const token = walletDetailsRef.current;
    if (isEmpty(token?.walletaddress)) {
      return;
    }
    try {
      const refreshedList = await fetchWalletBalances(
        [token],
        defaultCurrencyRedux?.symbol,
        {forcePriceRefresh: true},
      );
      const updated = findRefreshedToken(refreshedList, token);
      if (updated) {
        setTokenDetail(updated);
        dispatch(addCurrencyDetails(updated));
      }
    } catch (e) {
      console.log(e, 'refreshTokenSnapshot');
    }
  }, [defaultCurrencyRedux?.symbol, dispatch, findRefreshedToken]);

  useEffect(() => {
    setTokenDetail(walletDetailsFromRedux);
    setMarketPrice(null);
    setChange24h(null);
  }, [
    walletDetailsFromRedux?._id,
    walletDetailsFromRedux?.contractAddress,
    walletDetailsFromRedux?.currencySymbol,
    walletDetailsFromRedux?.walletaddress,
  ]);

  useFocusEffect(
    React.useCallback(() => {
      if (!isEmpty(walletDetailsFromRedux?.walletaddress)) {
        refreshTokenSnapshot();
        transactionListApi();
        ExplorerUrlCall();
      } else {
        setTransactionList([]);
      }
      return () => {};
    }, [
      walletDetailsFromRedux?.walletaddress,
      walletDetailsFromRedux?.tokenType,
      walletDetailsFromRedux?.contractAddress,
      walletDetailsFromRedux?.currencySymbol,
      walletDetailsFromRedux?.evmType,
      walletDetailsFromRedux?.decimal,
      walletDetailsFromRedux?.chainId,
      walletDetailsFromRedux?.networkName,
      walletDetailsFromRedux?.networkCurrencyName,
      walletDetailsFromRedux?.isTestnet,
      refreshTokenSnapshot,
    ]),
  );

  useEffect(() => {
    getDefaultCurrency();
  }, [defaultCurrencyRedux]);

  useEffect(() => {
    fetchMarketData();
  }, [
    activeToken?.currencySymbol,
    activeToken?.contractAddress,
    defaultCurrencyRedux?.symbol,
  ]);

  const fetchMarketData = async () => {
    const vsCurrency = (defaultCurrencyRedux?.symbol || 'usd').toLowerCase();
    const coinId = getCoingeckoIdForSymbol(activeToken?.currencySymbol);
    if (!coinId) {
      setMarketPrice(null);
      setChange24h(null);
      return;
    }
    try {
      const priceResponse = await axios.get(
        'https://api.coingecko.com/api/v3/simple/price',
        {
          params: {
            ids: coinId,
            vs_currencies: vsCurrency,
            include_24hr_change: true,
          },
        },
      );

      const coinPrice = priceResponse.data?.[coinId];
      if (coinPrice) {
        const livePrice = parseTokenFiatPrice(coinPrice[vsCurrency]);
        const liveChange = parseFloat(coinPrice[`${vsCurrency}_24h_change`]);
        setMarketPrice(livePrice > 0 ? livePrice : null);
        setChange24h(Number.isFinite(liveChange) ? liveChange : null);
      } else {
        setMarketPrice(null);
        setChange24h(null);
      }
    } catch (e) {
      setMarketPrice(null);
      setChange24h(null);
    }
  };

  const ExplorerUrlCall = async () => {
    try {
      const {status, data, mode} = await ExplorerUrlApi();
      if (status) {
        if (!isEmpty(data)) {
          data?.map(item => {
            if (mode == 'Live') {
              if (item?.network == 'ETH') {
                WalletConstants.ETH_EXPLORER = item?.liveurl;
                setETHUrl(item?.liveurl);
              } else if (item?.network == 'BNB') {
                WalletConstants.BSC_EXPLORER = item?.liveurl;
                setBNBUrl(item?.liveurl);
              }
            } else {
              if (item?.network == 'ETH') {
                WalletConstants.ETH_EXPLORER = item?.testurl;
                setETHUrl(item?.testurl);
              } else if (item?.network == 'BNB') {
                WalletConstants.BSC_EXPLORER = item?.testurl;
                setBNBUrl(item?.testurl);
              }
            }

            if (walletDetailsFromRedux?.currencySymbol == item?.network) {
              if (mode == 'Live') {
                setExplorerUrl(item.liveurl);
              } else {
                setExplorerUrl(item.testurl);
              }
            }
          });
        }
      }
    } catch (e) {
      console.log(e, 'err on ExplorerUrlCall');
    }
  };

  //transaction list api
  const transactionListApi = async () => {
    const token = walletDetailsRef.current || walletDetailsFromRedux;
    if (isEmpty(token?.walletaddress)) {
      setTransactionList([]);
      return;
    }
    const networkName =
      token?.networkName ||
      token?.networkCurrencyName ||
      token?.currencyName;
    let params = {
      address: token.walletaddress,
      tokenType: token?.tokenType,
      contractAddress: token?.contractAddress,
      currencyName: networkName,
      networkName,
      networkCurrencyName: networkName,
      evmType: token?.evmType,
      decimal: token?.decimal,
      chainId: token?.chainId,
      isTestnet: token?.isTestnet,
      txLimit: ACTIVITY_TX_LIMIT,
    };
    console.log(params, 'params++++');
    loader(true);

    const normalizeTxList = payload => {
      if (Array.isArray(payload)) {
        return payload;
      }
      if (Array.isArray(payload?.data)) {
        return payload.data;
      }
      if (Array.isArray(payload?.transactions)) {
        return payload.transactions;
      }
      if (Array.isArray(payload?.txs)) {
        return payload.txs;
      }
      if (Array.isArray(payload?.result)) {
        return payload.result;
      }
      return [];
    };

    if (params.tokenType == 'BTC') {
      try {
        const {status, result} = await getBTCHistory(params);
        loader(false);
        setTransactionList(status ? normalizeTxList(result) : []);
      } catch (e) {
        loader(false);
        setTransactionList([]);
      }
    } else {
      try {
        const {status, result} = await getWalletTransactions(params);

        loader(false);
        if (status) {
          const parsed = normalizeTxList(result);
          setTransactionList(parsed);
        } else {
          setTransactionList([]);
        }
      } catch (e) {
        loader(false);
        setTransactionList([]);
      }
    }
  };

  const formatTime = timestamp => {
    if (timestamp.toString().length == 13) {
      var milliseconds = timestamp;
    } else {
      var milliseconds = isNaN(timestamp * 1000) ? timestamp : timestamp * 1000;
    }
    const dateObject = new Date(milliseconds);
    return moment(dateObject).format('YYYY-MM-DD hh:mm A');
  };
  const getDefaultCurrency = () => {
    setFiatSymbol(defaultCurrencyRedux?.Code);
  };

  const keyExtractor = useCallback((item, index) => index.toString(), []);
  const cachedPrice = parseTokenFiatPrice(activeToken?.fiatVal);
  const tokenUnitPrice =
    marketPrice != null && marketPrice > 0 ? marketPrice : cachedPrice;
  const displayChange24h =
    change24h != null && Number.isFinite(change24h)
      ? change24h
      : parseTokenChangePercent(activeToken?.change) ?? 0;
  const changeDisplayText = formatToken24hChange(displayChange24h);
  const changeDisplayColor =
    Math.abs(displayChange24h) < 0.005
      ? Colors.GREY
      : displayChange24h > 0
      ? Colors.GREEN
      : Colors.RED;
  const tokenBalance = Number(activeToken?.balance) || 0;
  const totalFiatValue = (tokenBalance * tokenUnitPrice).toFixed(2);
  const shortContract = !isEmpty(activeToken?.contractAddress)
    ? `${activeToken.contractAddress.slice(
        0,
        6,
      )}...${activeToken.contractAddress.slice(-6)}`
    : t('walletHistory.nativeToken');

  const screenTitle = t('walletHistory.screenTitle', {
    name: activeToken?.currencyName || '',
    symbol: activeToken?.currencySymbol || '',
    tokenType: activeToken?.tokenType || '',
  });

  const _renderItem = ({item, index}) => {
    const walletAddress = activeToken?.walletaddress;
    const isReceive =
      item.to &&
      walletAddress &&
      item.to.toUpperCase() == walletAddress.toUpperCase();
    const txSymbol =
      item?.tokenSymbol ||
      activeToken?.currencySymbol ||
      walletDetailsFromRedux?.currencySymbol ||
      '';
    return (
      <TouchableWithoutFeedback
        onPress={() => {
          const txExplorer = item?.explorerURL || '';
          const txHash = item?.hash || '';
          const defaultTxUrl = !isEmpty(txExplorer) ? txExplorer + txHash : '';
          props.navigation.navigate('WalletHistoryWebView', {
            url:
              activeToken?.tokenType == 'ERC20' && !isEmpty(ethUrl)
                ? ethUrl + txHash
                : activeToken?.tokenType == 'BEP20' && !isEmpty(bnbUrl)
                ? bnbUrl + txHash
                : defaultTxUrl,
          });
        }}>
        <View
          style={[
            styles.txCard,
            {
              backgroundColor: theme.cardBackground,
              borderColor: theme.theme == 'dark' ? '#2D3440' : '#E8ECF2',
            },
          ]}>
          <View style={{flex: 1}}>
            <View style={{flexDirection: rowDirection, alignItems: 'center'}}>
              <View style={{flex: 0.5}}>
                <Text style={[styles.txType, {color: theme.text, textAlign}]}>
                  {item.procesType ? item.procesType : ''}
                </Text>
              </View>

              <View style={{flex: 0.5, alignItems: isRtl ? 'flex-start' : 'flex-end'}}>
                <Text
                  style={[
                    styles.txAmount,
                    {
                      color: isReceive ? Colors.GREEN : Colors.RED,
                      textAlign: valueTextAlign,
                      writingDirection: numericWritingDirection,
                    },
                  ]}>
                  {isReceive ? '+' : '-'} {parseFloat(item.value).toFixed(6)}{' '}
                  {txSymbol}
                </Text>
              </View>
            </View>
            <View style={{flexDirection: rowDirection, alignItems: 'center'}}>
              <View style={{flex: 0.5}}>
                <Text
                  style={[styles.txHash, {textAlign, writingDirection: 'ltr'}]}>
                  {item.hash && item.hash.substring(0, 8)}...
                  {item.hash.substring(item.hash.length - 8)}
                </Text>
              </View>
              <View
                style={{
                  flex: 0.5,
                  alignSelf: isRtl ? 'flex-start' : 'flex-end',
                }}>
                <Text
                  style={[
                    styles.txDate,
                    {textAlign: dateTextAlign, writingDirection: 'ltr'},
                  ]}>
                  {item.timeStamp ? formatTime(item.timeStamp) : ''}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </TouchableWithoutFeedback>
    );
  };

  console.log(transactionList?.length, 'transactionList+++');

  const renderActivityHeader = () => (
    <>
      <View style={styles.heroWrap}>
        <View style={[styles.tokenTitleRow, {flexDirection: rowDirection}]}>
          {CurrencyImages(
            activeToken?.imgUrl || '',
            activeToken?.tokenType,
            activeToken?.currencySymbol,
            activeToken?.capId,
          )}
          <View style={{marginStart: 10}}>
            <Text style={[styles.heroTokenName, {color: theme.text, textAlign}]}>
              {activeToken?.currencyName || activeToken?.currencySymbol}
            </Text>
            <Text style={[styles.heroTokenDate, {textAlign, writingDirection}]}>
              {t('walletHistory.today')}
            </Text>
          </View>
        </View>
        <Text
          style={[
            styles.heroFiatValue,
            {color: theme.text, textAlign, writingDirection: 'ltr'},
          ]}>
          {fiatSymbol}
          {totalFiatValue}
        </Text>
        <View style={[styles.heroChangeRow, {flexDirection: rowDirection}]}>
          <Text
            style={[
              styles.heroTokenAmount,
              {color: theme.text, textAlign, writingDirection: 'ltr'},
            ]}>
            {tokenBalance} {activeToken?.currencySymbol}
          </Text>
          <Text
            style={[
              styles.heroPercent,
              {
                color: changeDisplayColor,
                marginStart: 10,
                writingDirection: numericWritingDirection,
              },
            ]}>
            ({changeDisplayText})
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.chartCard,
          {
            backgroundColor: theme.cardBackground,
            borderColor: theme.theme == 'dark' ? '#2D3440' : '#E8ECF2',
          },
        ]}>
        <View style={styles.chartArea}>
          <TradingViewPriceChart
            currencySymbol={activeToken?.currencySymbol}
            fiatSymbol={defaultCurrencyRedux?.symbol || 'usd'}
            range={selectedRange}
            theme={theme}
            height={220}
            textAlign={textAlign}
            loadingLabel={t('walletHistory.loadingChart')}
            unavailableLabel={t('walletHistory.noChartData')}
          />
        </View>
        <View style={[styles.rangeRow, {flexDirection: rowDirection}]}>
          {['1D', '1W', '1M', '3M', '1Y', '3Y'].map((label, idx) => (
            <TouchableOpacity
              key={label}
              onPress={() => setSelectedRange(label)}
              style={[
                styles.rangeChip,
                selectedRange === label && {
                  backgroundColor: theme.theme == 'dark' ? '#2E3744' : '#FFFFFF',
                  borderWidth: 1,
                  borderColor: '#E3E8F0',
                  shadowColor: '#000',
                  shadowOffset: {width: 0, height: 2},
                  shadowOpacity: 0.08,
                  shadowRadius: 4,
                  elevation: 2,
                },
              ]}>
              <Text
                style={[
                  styles.rangeChipText,
                  {color: selectedRange === label ? theme.text : '#7B8696'},
                ]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={[styles.quickActionRow, {flexDirection: rowDirection}]}>
        <TouchableOpacity style={styles.quickActionItem}>
          <View style={styles.quickActionIconWrap}>
            <Icon type={AppIcons.Feather} name={'dollar-sign'} size={18} color={'#10B981'} />
          </View>
          <Text style={[styles.quickActionText, {writingDirection}]}>
            {t('walletHistory.buy')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.quickActionItem}
          onPress={() => props.navigation.navigate('WalletHome', {screen: 'SwapHome'})}>
          <View style={styles.quickActionIconWrap}>
            <Icon type={AppIcons.Feather} name={'shuffle'} size={18} color={'#111827'} />
          </View>
          <Text style={[styles.quickActionText, {writingDirection}]}>
            {t('walletHistory.swap')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.quickActionItem}
          onPress={() => props.navigation.navigate('WalletSend')}>
          <View style={styles.quickActionIconWrap}>
            <View style={isRtl ? {transform: [{scaleX: -1}]} : null}>
              <Icon type={AppIcons.Feather} name={'send'} size={18} color={'#0EA5E9'} />
            </View>
          </View>
          <Text style={[styles.quickActionText, {writingDirection}]}>
            {t('walletHistory.send')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.quickActionItem}
          onPress={() => props.navigation.navigate('WalletReceive')}>
          <View style={styles.quickActionIconWrap}>
            <Icon type={AppIcons.Feather} name={'download'} size={18} color={'#F97316'} />
          </View>
          <Text style={[styles.quickActionText, {writingDirection}]}>
            {t('walletHistory.receive')}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.sectionTitle, {color: theme.text, textAlign, writingDirection}]}>
        {t('walletHistory.tokenDetails')}
      </Text>
      <View
        style={[
          styles.detailCard,
          {
            backgroundColor: theme.cardBackground,
            borderColor: theme.theme == 'dark' ? '#2D3440' : '#E8ECF2',
          },
        ]}>
        <DetailRow
          label={t('walletHistory.contractAddress')}
          value={shortContract}
          valueColor={theme.text}
        />
        <DetailRow
          label={t('walletHistory.tokenDecimal')}
          value={String(activeToken?.decimal || 0)}
          valueColor={theme.text}
        />
      </View>

      <Text style={[styles.sectionTitle, {color: theme.text, textAlign, writingDirection}]}>
        {t('walletHistory.marketDetails')}
      </Text>
      <View
        style={[
          styles.detailCard,
          {
            backgroundColor: theme.cardBackground,
            borderColor: theme.theme == 'dark' ? '#2D3440' : '#E8ECF2',
          },
        ]}>
        <DetailRow
          label={t('walletHistory.tokenPrice')}
          value={`${fiatSymbol}${Number(tokenUnitPrice).toFixed(2)}`}
          valueColor={theme.text}
        />
        <DetailRow
          label={t('walletHistory.change24h')}
          value={changeDisplayText}
          valueColor={changeDisplayColor}
        />
        <DetailRow
          label={t('walletHistory.portfolioValue')}
          value={`${fiatSymbol}${totalFiatValue}`}
          valueColor={theme.text}
        />
      </View>

      <View style={[styles.txHeadingRow, {flexDirection: rowDirection}]}>
        <View style={{flex: 1}}>
          <Text style={[styles.txHeading, {color: theme.text, textAlign, writingDirection}]}>
            {t('walletHistory.activityTitle', {
              name:
                activeToken?.currencyName ||
                activeToken?.currencySymbol,
            })}
          </Text>
        </View>
        <View style={{flexDirection: rowDirection, alignItems: 'center'}}>
          <Text
            style={[
              styles.txCount,
              {color: theme.text, writingDirection: 'ltr'},
            ]}>
            {transactionList?.length || 0}
          </Text>
          <TouchableOpacity
            onPress={() => props.navigation.navigate('WalletActivity')}
            style={[
              styles.allActivityBtn,
              {
                marginStart: 10,
                borderColor: theme.theme == 'dark' ? '#2D3440' : '#D7DEE8',
              },
            ]}>
            <Text style={[styles.allActivityBtnText, {color: theme.text}]}>
              {t('walletHistory.allActivity')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );

  return (
    <>
      <AppMainHeader name={screenTitle} leftImage={'backMain'} />
      <View
        style={{
          flex: 1,
          backgroundColor: theme.theme == 'dark' ? '#0F1115' : '#F6F8FC',
        }}>
        <FlatList
          data={transactionList}
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
          renderItem={_renderItem}
          keyExtractor={keyExtractor}
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          updateCellsBatchingPeriod={30}
          removeClippedSubviews={false}
          ListHeaderComponent={renderActivityHeader}
          contentContainerStyle={{paddingBottom: 30}}
          ListEmptyComponent={
            isLoading ? (
              <View style={{alignItems: 'center', marginHorizontal: 18}}>
                <WalletHistorySkletonLoader />
              </View>
            ) : (
              <View
                style={[
                  styles.emptyCard,
                  {
                    backgroundColor: theme.cardBackground,
                    borderColor: theme.theme == 'dark' ? '#2D3440' : '#E8ECF2',
                  },
                ]}>
                <Text style={[styles.emptyText, {textAlign, writingDirection}]}>
                  {t('walletHistory.noTransactions')}
                </Text>
              </View>
            )
          }
        />
      </View>
    </>
  );
};

export default WalletHistory;

const styles = StyleSheet.create({
  heroWrap: {
    paddingHorizontal: 22,
    paddingTop: 24,
  },
  tokenTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroTokenName: {
    fontFamily: Fonts.Bold,
    fontSize: 30 / 2,
  },
  heroTokenDate: {
    fontFamily: Fonts.Medium,
    fontSize: 11,
    color: '#6B7280',
  },
  heroFiatValue: {
    marginTop: 8,
    fontFamily: Fonts.Bold,
    fontSize: 34,
  },
  heroChangeRow: {
    marginTop: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroTokenAmount: {
    fontFamily: Fonts.Medium,
    fontSize: 13,
    color: '#16A34A',
  },
  heroPercent: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
  },
  chartCard: {
    marginHorizontal: 12,
    marginTop: 14,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 10,
    backgroundColor: '#F3F4F7',
    borderColor: '#ECEEF3',
  },
  chartArea: {
    height: 220,
    borderRadius: 12,
    overflow: 'hidden',
  },
  chartLoaderText: {
    fontFamily: Fonts.Medium,
    color: '#7B8696',
    fontSize: 12,
    alignSelf: 'center',
    marginBottom: 8,
  },
  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  rangeChip: {
    minWidth: 42,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rangeChipText: {
    fontFamily: Fonts.Medium,
    fontSize: 23 / 2,
    color: '#667085',
  },
  quickActionRow: {
    marginTop: 16,
    marginHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickActionItem: {
    alignItems: 'center',
  },
  quickActionIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#EEF3F8',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },
  quickActionText: {
    marginTop: 7,
    fontFamily: Fonts.semiBold,
    color: '#556070',
    fontSize: 12,
  },
  sectionTitle: {
    marginTop: 18,
    marginHorizontal: 14,
    fontFamily: Fonts.Bold,
    fontSize: 16,
  },
  detailCard: {
    marginTop: 8,
    marginHorizontal: 12,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  txHeadingRow: {
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 18,
    marginBottom: 2,
  },
  txHeading: {
    fontFamily: Fonts.semiBold,
    fontSize: 16,
  },
  txCount: {
    fontFamily: Fonts.Medium,
    fontSize: 12,
    backgroundColor: '#E8EDF9',
    overflow: 'hidden',
    borderRadius: 10,
    minWidth: 24,
    textAlign: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  allActivityBtn: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  allActivityBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
  },
  txCard: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginHorizontal: 14,
    marginTop: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  txType: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
  },
  txAmount: {
    fontFamily: Fonts.Medium,
  },
  txHash: {
    fontFamily: Fonts.semiBold,
    color: Colors.GREY,
    fontSize: 11,
    marginTop: 3,
  },
  txDate: {
    fontSize: 11,
    fontFamily: Fonts.semiBold,
    color: Colors.GREY,
    marginTop: 3,
  },
  emptyText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    textAlign: 'center',
    color: Colors.GREY,
  },
  emptyCard: {
    marginHorizontal: 14,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 10,
  },
});
