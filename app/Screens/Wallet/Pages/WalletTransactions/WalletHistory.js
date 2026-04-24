import React, {useCallback, useContext, useEffect, useState} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  TouchableWithoutFeedback,
  ActivityIndicator,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import moment from 'moment';
import {useSelector} from 'react-redux';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppHeader from '../../../../Global/Components/AppHeader';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import {CurrencyImages} from '../../../../assets/Images/CurrencyImages';
import {getWalletTransactions} from '../../../../BlockChainActions/EVMActions';
import {getBTCHistory} from '../../../../BlockChainActions/BTCActions';
import {ExplorerUrlApi} from '../../../../api/Actions';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {WalletConstants} from '../../../../config/Wallet/WalletConstants';
import WalletHistorySkletonLoader from '../../Components/WalletHistorySkeletoLoader';
import {sleep} from '../../../../Global/Helper/Sleep';

const WalletHistory = props => {
  //theme config
  const theme = useContext(themeContext);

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

  useEffect(() => {
    transactionListApi();
    ExplorerUrlCall();
  }, []);

  useEffect(() => {
    getDefaultCurrency();
  }, [defaultCurrencyRedux]);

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

    if (params.tokenType == 'BTC') {
      try {
        const {status, result} = await getBTCHistory(params);
        loader(false);
        if (status) {
          setTransactionList(result);
        }
      } catch (e) {
        loader(false);
      }
    } else {
      try {
        const {status, result} = await getWalletTransactions(params);

        loader(false);
        if (status) {
          let arr = [];
          result?.map((item, index) => {
            if (item?.value > 0) {
              arr?.push(item);
            }
          });
          setTransactionList(arr);
        }
      } catch (e) {
        loader(false);
      }
    }
  };

  const convert = timestamp => {
    if (timestamp.toString().length == 13) {
      var milliseconds = timestamp;
    } else {
      var milliseconds = isNaN(timestamp * 1000) ? timestamp : timestamp * 1000;
    }
    const dateObject = new Date(milliseconds);
    return (
      <Text
        style={{
          textAlign: 'right',
          fontSize: 10,
          fontFamily: Fonts.semiBold,
          color: Colors.GREY,
        }}>
        {moment(dateObject).format('YYYY-MM-DD hh:mm A')}
      </Text>
    );
  };
  const getDefaultCurrency = () => {
    setFiatSymbol(defaultCurrencyRedux?.Code);
  };

  const keyExtractor = useCallback((item, index) => index.toString(), []);

  const _renderItem = ({item, index}) => {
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
          style={{
            backgroundColor:
              theme.theme == 'dark'
                ? theme.PrimaryCardColor
                : theme.cardBackground,
            borderRadius: 5,
            elevation: 5,
            shadowColor: Colors.GREY,
            shadowOffset: {width: 0, height: 2},
            marginBottom: 10,
            flexDirection: 'row',
            paddingHorizontal: 10,
            paddingVertical: 10,
            marginHorizontal: 20,
            marginTop: 2,
          }}>
          <View style={{flex: 1}}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <View style={{flex: 0.5}}>
                <Text
                  style={{
                    fontFamily: Fonts.semiBold,
                    color: theme.text,
                    textAlign: 'left',
                  }}>
                  {item.procesType ? item.procesType : ''}
                </Text>
              </View>

              <View style={{flex: 0.5}}>
                <View
                  style={{
                    alignSelf: 'flex-end',
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}>
                  <>
                    {item.to &&
                    item.to.toUpperCase() ==
                      walletDetailsFromRedux.walletaddress.toUpperCase() ? (
                      <Text
                        style={{
                          fontFamily: Fonts.Medium,
                          color: theme.text,
                          color: Colors.GREEN,
                        }}>
                        + {parseFloat(item.value).toFixed(6)}{' '}
                        {walletDetailsFromRedux.currencySymbol}
                      </Text>
                    ) : (
                      <Text
                        style={{
                          fontFamily: Fonts.Medium,
                          color: theme.text,
                          color: Colors.RED,
                        }}>
                        - {parseFloat(item.value).toFixed(6)}{' '}
                        {walletDetailsFromRedux.currencySymbol}
                      </Text>
                    )}
                  </>
                </View>
              </View>
            </View>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <View style={{flex: 0.5}}>
                <Text
                  style={{
                    fontFamily: Fonts.semiBold,
                    color: Colors.GREY,
                    textAlign: 'left',
                    fontSize: 10,
                  }}>
                  {item.hash && item.hash.substring(1, 10)}...
                  {item.hash.substring(20, 30)}
                </Text>
              </View>
              <View
                style={{
                  flex: 0.5,
                  alignSelf: 'flex-end',
                }}>
                {item.timeStamp && convert(item.timeStamp)}
              </View>
            </View>
          </View>
        </View>
      </TouchableWithoutFeedback>
    );
  };

  console.log(transactionList?.length, 'transactionList+++');

  return (
    <>
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: Colors.PRIMARY,
        }}
      />
      <AppHeader
        name={`${
          walletDetailsFromRedux.currencyName +
          ' ' +
          walletDetailsFromRedux.currencySymbol
        } (${walletDetailsFromRedux.tokenType})`}
        leftImage={'back'}
      />
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: theme.background,
        }}>
        <View
          style={{
            height: 'auto',
            paddingVertical: 15,
          }}>
          <View style={{flexDirection: 'row', marginHorizontal: 20}}>
            <View style={{flex: 0.1}}>
              {CurrencyImages(
                walletDetailsFromRedux?.imgUrl == ''
                  ? ''
                  : WalletConstants?.apiURl +
                      '/' +
                      walletDetailsFromRedux?.imgUrl,
                walletDetailsFromRedux?.tokenType,
                walletDetailsFromRedux?.currencySymbol,
              )}
            </View>

            <View style={{flex: 0.6, marginHorizontal: 10}}>
              <Text
                style={{
                  fontFamily: Fonts.Bold,
                  fontSize: 24,
                  color: theme.text,
                }}>
                {walletDetailsFromRedux.currencySymbol == 'BTC'
                  ? walletDetailsFromRedux.balance
                      ?.toString()
                      .match(/^-?\d+(?:\.\d{0,6})?/)[0]
                  : walletDetailsFromRedux.currencySymbol == 'BNB'
                  ? walletDetailsFromRedux.balance
                      ?.toString()
                      .match(/^-?\d+(?:\.\d{0,4})?/)[0]
                  : walletDetailsFromRedux.currencySymbol == 'ETH'
                  ? walletDetailsFromRedux.balance
                      ?.toString()
                      .match(/^-?\d+(?:\.\d{0,5})?/)[0]
                  : walletDetailsFromRedux.currencySymbol == 'TRX'
                  ? walletDetailsFromRedux.balance
                      ?.toString()
                      .match(/^-?\d+(?:\.\d{0,3})?/)[0]
                  : walletDetailsFromRedux.balance
                      ?.toString()
                      .match(/^-?\d+(?:\.\d{0,3})?/)[0]}
              </Text>

              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Text
                  style={{
                    fontFamily: Fonts.Regular,
                    fontSize: 14,
                    color: theme.text,
                  }}>
                  {fiatSymbol}{' '}
                  {(
                    walletDetailsFromRedux.balance *
                    walletDetailsFromRedux.fiatVal
                  ).toFixed(3)}
                </Text>

                <View
                  style={{
                    marginHorizontal: 10,
                    alignSelf: 'center',
                    paddingHorizontal: 15,
                    paddingVertical: 5,
                    borderRadius: 15,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <Text
                    style={{
                      fontFamily: Fonts.semiBold,
                      fontSize: 12,
                      color:
                        walletDetailsFromRedux.change > 0
                          ? Colors.GREEN
                          : Colors.RED,
                    }}>
                    {walletDetailsFromRedux.change > 0 && '+'}
                    {walletDetailsFromRedux.change != ''
                      ? walletDetailsFromRedux.change + '%'
                      : ''}
                  </Text>
                </View>
              </View>
            </View>

            <View style={{flex: 0.3, marginHorizontal: 5}}>
              <Text
                style={{
                  textAlign: 'right',
                  fontFamily: Fonts.Regular,
                  fontSize: 12,
                  color: theme.text,
                }}>
                ({fiatSymbol} {walletDetailsFromRedux.fiatVal?.toString()})
              </Text>
            </View>
          </View>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: 20,
              marginHorizontal: 10,
            }}>
            <TouchableOpacity
              style={{flex: 0.5, alignItems: 'center'}}
              onPress={() => {
                props.navigation.navigate('WalletSend');
              }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 45,
                  backgroundColor: theme.primary,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                <Icon
                  type={AppIcons.AntDesign}
                  name={'upload'}
                  size={20}
                  color={Colors.WHITE}
                  style={{
                    alignSelf: 'center',
                  }}
                />
              </View>
              <Text
                style={{
                  fontFamily: Fonts.Bold,
                  color: Colors.GREY,
                  fontSize: 12,
                  marginTop: 5,
                }}>
                Send
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{flex: 0.5, alignItems: 'center'}}
              onPress={() => {
                props.navigation.navigate('WalletReceive');
              }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 45,
                  backgroundColor: theme.primary,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                <Icon
                  type={AppIcons.AntDesign}
                  name={'download'}
                  size={20}
                  color={Colors.WHITE}
                  style={{
                    alignSelf: 'center',
                  }}
                />
              </View>
              <Text
                style={{
                  fontFamily: Fonts.Bold,
                  color: Colors.GREY,
                  fontSize: 12,
                  marginTop: 5,
                }}>
                Receive
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginHorizontal: 20,
            marginTop: 10,
          }}>
          <View style={{flex: 1}}>
            <Text
              style={{
                fontFamily: Fonts.semiBold,
                fontSize: 16,
                color: theme.text,
              }}>
              Transaction History
            </Text>
          </View>
        </View>
        {/* <ActivityIndicator color={theme.text} size="large" /> */}

        <View style={{flex: 1, marginTop: 10}}>
          {transactionList != undefined && transactionList?.length == 0 ? (
            <View>
              {isLoading == true ? (
                <View style={{alignItems: 'center', marginHorizontal: 18}}>
                  <WalletHistorySkletonLoader />
                </View>
              ) : (
                <Text
                  style={{
                    fontFamily: Fonts.semiBold,
                    fontSize: 12,
                    textAlign: 'center',
                    color: Colors.GREY,
                  }}>
                  No Transactions Found!
                </Text>
              )}
            </View>
          ) : (
            <FlatList
              data={transactionList}
              showsVerticalScrollIndicator={false}
              renderItem={_renderItem}
              keyExtractor={keyExtractor}
              initialNumToRender={10}
              maxToRenderPerBatch={5}
              updateCellsBatchingPeriod={30}
              removeClippedSubviews={false}
            />
          )}
        </View>
      </SafeAreaView>
    </>
  );
};

export default WalletHistory;
