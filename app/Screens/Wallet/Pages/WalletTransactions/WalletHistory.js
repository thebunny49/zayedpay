import React, {useCallback, useContext, useEffect, useState} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  TouchableWithoutFeedback,
  StyleSheet,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import moment from 'moment';
import {useSelector} from 'react-redux';
import axios from 'axios';
import {useFocusEffect} from '@react-navigation/native';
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
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Path,
  Stop,
  Circle,
} from 'react-native-svg';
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
  const [chartPoints, setChartPoints] = useState([]);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartDelta, setChartDelta] = useState(0);

  useFocusEffect(
    React.useCallback(() => {
      if (!isEmpty(walletDetailsFromRedux?.walletaddress)) {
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
    ]),
  );

  useEffect(() => {
    getDefaultCurrency();
  }, [defaultCurrencyRedux]);

  useEffect(() => {
    fetchMarketChart(selectedRange);
  }, [selectedRange, walletDetailsFromRedux?.currencySymbol, defaultCurrencyRedux?.symbol]);

  const getCoinGeckoId = () => {
    const symbol = (walletDetailsFromRedux?.currencySymbol || '').toUpperCase();
    const map = {
      BTC: 'bitcoin',
      ETH: 'ethereum',
      BNB: 'binancecoin',
      TRX: 'tron',
      USDT: 'tether',
      USDC: 'usd-coin',
      DAI: 'dai',
      WBTC: 'wrapped-bitcoin',
      WETH: 'weth',
      UNI: 'uniswap',
    };
    return map[symbol] || 'ethereum';
  };

  const getDaysFromRange = range => {
    switch (range) {
      case '1W':
        return '7';
      case '1M':
        return '30';
      case '3M':
        return '90';
      case '1Y':
        return '365';
      case '3Y':
        return '1095';
      case '1D':
      default:
        return '1';
    }
  };

  const normalizeChartPoints = prices => {
    if (!Array.isArray(prices) || prices.length === 0) {
      return [];
    }
    const values = prices.map(item => Number(item[1]) || 0);
    const sourcePoints = values.length > 42 ? values.slice(values.length - 42) : values;
    const max = Math.max(...values);
    const min = Math.min(...values);
    const spread = Math.max(max - min, 1);
    return sourcePoints.map((value, index) => {
      const x = sourcePoints.length > 1 ? (index / (sourcePoints.length - 1)) * 100 : 0;
      const y = 88 - ((value - min) / spread) * 68;
      return {
        x,
        y,
      };
    });
  };

  const createSmoothPath = points => {
    if (!points || points.length === 0) {
      return '';
    }
    if (points.length === 1) {
      return `M ${points[0].x} ${points[0].y}`;
    }
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const controlX = (prev.x + curr.x) / 2;
      path += ` Q ${controlX} ${prev.y} ${curr.x} ${curr.y}`;
    }
    return path;
  };

  const createAreaPath = points => {
    if (!points || points.length === 0) {
      return '';
    }
    const linePath = createSmoothPath(points);
    const firstPoint = points[0];
    const lastPoint = points[points.length - 1];
    return `${linePath} L ${lastPoint.x} 96 L ${firstPoint.x} 96 Z`;
  };

  const fetchMarketChart = async range => {
    const vsCurrency = (defaultCurrencyRedux?.symbol || 'usd').toLowerCase();
    const coinId = getCoinGeckoId();
    const days = getDaysFromRange(range);
    setChartLoading(true);
    try {
      const {data} = await axios.get(
        `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart`,
        {
          params: {
            vs_currency: vsCurrency,
            days,
          },
        },
      );
      const prices = data?.prices || [];
      const points = normalizeChartPoints(prices);
      setChartPoints(points);
      if (prices.length >= 2) {
        const first = Number(prices[0][1]) || 0;
        const last = Number(prices[prices.length - 1][1]) || 0;
        const delta = first > 0 ? ((last - first) / first) * 100 : 0;
        setChartDelta(delta);
      } else {
        setChartDelta(0);
      }
    } catch (e) {
      setChartPoints([]);
      setChartDelta(0);
    } finally {
      setChartLoading(false);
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
    if (isEmpty(walletDetailsFromRedux?.walletaddress)) {
      setTransactionList([]);
      return;
    }
    let params = {
      address: walletDetailsFromRedux.walletaddress,
      tokenType: walletDetailsFromRedux?.tokenType,
      contractAddress: walletDetailsFromRedux?.contractAddress,
      currencyName: walletDetailsFromRedux?.currencyName,
      evmType: walletDetailsFromRedux?.evmType,
      decimal: walletDetailsFromRedux?.decimal,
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
  const totalFiatValue = (
    (Number(walletDetailsFromRedux?.balance) || 0) *
    (Number(walletDetailsFromRedux?.fiatVal) || 0)
  ).toFixed(2);
  const shortContract = !isEmpty(walletDetailsFromRedux?.contractAddress)
    ? `${walletDetailsFromRedux.contractAddress.slice(
        0,
        6,
      )}...${walletDetailsFromRedux.contractAddress.slice(-6)}`
    : t('walletHistory.nativeToken');

  const screenTitle = t('walletHistory.screenTitle', {
    name: walletDetailsFromRedux?.currencyName || '',
    symbol: walletDetailsFromRedux?.currencySymbol || '',
    tokenType: walletDetailsFromRedux?.tokenType || '',
  });

  const _renderItem = ({item, index}) => {
    const isReceive =
      item.to &&
      walletDetailsFromRedux.walletaddress &&
      item.to.toUpperCase() == walletDetailsFromRedux.walletaddress.toUpperCase();
    return (
      <TouchableWithoutFeedback
        onPress={() => {
          props.navigation.navigate('WalletHistoryWebView', {
            url:
              walletDetailsFromRedux?.tokenType == 'ERC20'
                ? ethUrl + item?.hash
                : walletDetailsFromRedux?.tokenType == 'BEP20'
                ? bnbUrl + item?.hash
                : walletDetailsFromRedux?.tokenType == 'BTC'
                ? item.explorerURL + item.hash
                : item.explorerURL + item.hash,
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
                  {walletDetailsFromRedux.currencySymbol}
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
            walletDetailsFromRedux?.imgUrl || '',
            walletDetailsFromRedux?.tokenType,
            walletDetailsFromRedux?.currencySymbol,
            walletDetailsFromRedux?.capId,
          )}
          <View style={{marginStart: 10}}>
            <Text style={[styles.heroTokenName, {color: theme.text, textAlign}]}>
              {walletDetailsFromRedux?.currencyName || walletDetailsFromRedux?.currencySymbol}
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
            {walletDetailsFromRedux?.balance || 0} {walletDetailsFromRedux?.currencySymbol}
          </Text>
          <Text
            style={[
              styles.heroPercent,
              {
                color: Number(chartDelta) >= 0 ? Colors.GREEN : Colors.RED,
                marginStart: 10,
                writingDirection: numericWritingDirection,
              },
            ]}>
            ({Number(chartDelta) > 0 ? '+' : ''}
            {Number(chartDelta).toFixed(2)}%)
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
          {chartLoading ? (
            <Text style={[styles.chartLoaderText, {textAlign, writingDirection}]}>
              {t('walletHistory.loadingChart')}
            </Text>
          ) : chartPoints.length > 1 ? (
            <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
              <Defs>
                <SvgLinearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor="#5B8CFF" stopOpacity="0.20" />
                  <Stop offset="100%" stopColor="#5B8CFF" stopOpacity="0.02" />
                </SvgLinearGradient>
              </Defs>
              <Path d={createAreaPath(chartPoints)} fill="url(#chartFill)" />
              <Path
                d={createSmoothPath(chartPoints)}
                stroke="#5A67F2"
                strokeWidth="1.3"
                fill="none"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <Circle
                cx={chartPoints[chartPoints.length - 1].x}
                cy={chartPoints[chartPoints.length - 1].y}
                r="1.2"
                fill="#5A67F2"
              />
            </Svg>
          ) : (
            <Text style={[styles.chartLoaderText, {textAlign, writingDirection}]}>
              {t('walletHistory.noChartData')}
            </Text>
          )}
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
          value={String(walletDetailsFromRedux?.decimal || 0)}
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
          value={`${fiatSymbol}${Number(walletDetailsFromRedux?.fiatVal || 0).toFixed(4)}`}
          valueColor={theme.text}
        />
        <DetailRow
          label={t('walletHistory.change24h')}
          value={`${Number(chartDelta) > 0 ? '+' : ''}${Number(chartDelta).toFixed(2)}%`}
          valueColor={Number(chartDelta) >= 0 ? Colors.GREEN : Colors.RED}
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
                walletDetailsFromRedux?.currencyName ||
                walletDetailsFromRedux?.currencySymbol,
            })}
          </Text>
        </View>
        <Text
          style={[
            styles.txCount,
            {color: theme.text, writingDirection: 'ltr'},
          ]}>
          {transactionList?.length || 0}
        </Text>
      </View>
    </>
  );

  return (
    <>
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: Colors.PRIMARY,
        }}
      />
      <AppMainHeader name={screenTitle} leftImage={'backMain'} />
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: theme.theme == 'dark' ? '#0F1115' : '#F6F8FC',
        }}>
        <FlatList
          data={transactionList}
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
      </SafeAreaView>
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
    height: 170,
    borderRadius: 12,
    backgroundColor: '#F3F4F7',
    overflow: 'hidden',
    justifyContent: 'center',
    paddingHorizontal: 6,
    paddingVertical: 10,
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
