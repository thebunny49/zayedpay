import React, {useCallback, useContext, useMemo, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
} from 'react-native';
import AppTouchable from '../../../../Global/Components/AppTouchable';
import {Colors} from '../../../../Global/Theme/Colors';
import themeContext from '../../../../Global/Theme/themeContext';
import {useDispatch, useSelector} from 'react-redux';
import Search from '../../../../Global/Components/Search';
import {useFocusEffect} from '@react-navigation/native';
import {addCurrencyDetails} from '../../../../Redux/Actions/walletDetailsAction';
import {selectedCurrencyList} from '../../../../Redux/Actions/selectedcurrencyListAction';
import {
  fetchWalletBalances,
  getWalletTokensFingerprint,
  parseTokenFiatPrice,
  resolveTokenListSnapshot,
} from '../../../../Global/Helper/walletBalanceFetch';
import {useNavigation} from '@react-navigation/native';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppMainHeader from '../../../../Global/Components/AppMainHeader';
import AppLoader from '../../../../Global/Components/AppLoader';
import {CurrencyImages} from '../../../../assets/Images/CurrencyImages';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {useDirection} from '../../../../localization/DirectionProvider';

const styles = theme =>
  StyleSheet.create({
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
    listWrapper: {
      flex: 1,
    },
    emptyText: {
      color: Colors.GREY,
      fontFamily: Fonts.Bold,
      fontSize: 14,
      alignSelf: 'center',
      marginTop: 20,
    },
    tokenCard: {
      borderRadius: 14,
      elevation: 1,
      shadowColor: Colors.GREY,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.12,
      shadowRadius: 4,
      marginBottom: 10,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginHorizontal: 16,
      marginTop: 4,
      borderWidth: 1,
      borderColor: Colors.CARDCOLOR,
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
    leftCol: {
      flex: 0.18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rightCol: {
      flex: 0.82,
    },
    rowTop: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4,
    },
    rowBottom: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 2,
    },
    nameWrap: {
      flex: 0.5,
    },
    amountWrap: {
      flex: 0.5,
      alignItems: 'flex-end',
    },
    tokenSymbol: {
      fontFamily: Fonts.Bold,
      fontSize: 14,
    },
    tokenBalance: {
      fontFamily: Fonts.Bold,
      fontSize: 14,
    },
    fiatLeftWrap: {
      flex: 0.5,
      flexDirection: 'row',
      alignItems: 'center',
    },
    fiatRightWrap: {
      flex: 0.5,
      alignItems: 'flex-end',
    },
    fiatValue: {
      fontFamily: Fonts.semiBold,
      color: Colors.GREY,
      fontSize: 12,
    },
    fiatTotal: {
      fontFamily: Fonts.semiBold,
      color: Colors.GREY,
      fontSize: 12,
    },
    changeText: {
      fontFamily: Fonts.semiBold,
      marginHorizontal: 5,
      fontSize: 12,
    },
  });

const ReceiveList = props => {
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);
  const navigation = useNavigation();
  const {rowDirection, textAlign, isRtl} = useDirection();
  const endAlign = isRtl ? 'flex-start' : 'flex-end';

  const defaultCurrencyRedux = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );

  const [defaultCurrency, setDefaultCurrency] = useState('');
  //for search bar
  const onChangeSearch = query => setSearchQuery(query);
  //for search function
  const [searchQuery, setSearchQuery] = useState('');
  const [state, setState] = useState({
    data: [],
    loading: true,
  });
  const {data, loading} = state;

  const filterdData = searchQuery // based on text, filter data and use filtered data
    ? data?.filter(item => {
        //console.log("itemitemitem", item.currency.currencyName);
        const itemData = item?.currencyName?.toUpperCase();
        // console.log(itemData);
        const textData = searchQuery?.toUpperCase();
        return itemData?.indexOf(textData) > -1;
      })
    : data; // on on text, u can return all data

  //redux
  const dispatch = useDispatch();
  const setWalletDetailsinRedux = item => dispatch(addCurrencyDetails(item));

  const walletDetails = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const cachedCurrencyList = useSelector(
    state => state.selectedCurrencyListReducer.selectedList,
  );

  const enabledTokensFingerprint = useMemo(
    () => getWalletTokensFingerprint(walletDetails, selectedWalletIndex),
    [walletDetails, selectedWalletIndex],
  );

  useFocusEffect(
    React.useCallback(() => {
      let cancelled = false;
      const fiatSymbol = defaultCurrencyRedux?.symbol;

      if (!isEmpty(defaultCurrencyRedux)) {
        setDefaultCurrency(defaultCurrencyRedux?.Code);
      }

      const {tokens, initialList, forcePriceRefresh} = resolveTokenListSnapshot(
        walletDetails,
        selectedWalletIndex,
        cachedCurrencyList,
      );

      if (isEmpty(tokens) || isEmpty(fiatSymbol)) {
        setState({data: [], loading: false});
        return () => {
          cancelled = true;
        };
      }

      const hasCachedTokens = initialList.length > 0;
      setState({
        data: initialList,
        loading: !hasCachedTokens,
      });

      (async () => {
        try {
          const list = await fetchWalletBalances(tokens, fiatSymbol, {
            forcePriceRefresh,
            onPartialUpdate: partial => {
              if (cancelled) {
                return;
              }
              dispatch(selectedCurrencyList(partial));
              setState({data: partial, loading: false});
            },
          });
          if (cancelled) {
            return;
          }
          dispatch(selectedCurrencyList(list));
          setState({data: list, loading: false});
        } catch (e) {
          console.log(e, 'ReceiveList fetch balances');
          if (!cancelled) {
            setState(prev => ({...prev, loading: false}));
          }
        }
      })();

      return () => {
        cancelled = true;
      };
    }, [enabledTokensFingerprint, selectedWalletIndex, defaultCurrencyRedux, dispatch]),
  );

  const keyExtractor = useCallback((item, index) => index.toString(), []);

  const _renderItem = ({item, index}) => {
    return (
      <AppTouchable
        onPress={() => {
          setWalletDetailsinRedux(item);
          navigation.navigate('WalletReceive');
        }}
        style={{borderRadius: 14, overflow: 'hidden'}}>
        <View
          style={[
            style.tokenCard,
            {
              flexDirection: rowDirection,
              backgroundColor:
                theme.theme === 'dark'
                  ? theme.PrimaryCardColor
                  : Colors.CARDCOLOR,
            },
          ]}>
          <View style={style.leftCol}>
            <View
              style={style.tokenIconOuter}>
              {CurrencyImages(
                item?.imgUrl || '',
                item?.tokenType,
                item?.currencySymbol,
                item?.capId,
              )}
            </View>
          </View>
          <View style={style.rightCol}>
            <View style={[style.rowTop, {flexDirection: rowDirection}]}>
              <View style={style.nameWrap}>
                <Text
                  style={{
                    ...style.tokenSymbol,
                    color: theme.text,
                    textAlign,
                  }}>
                  {item.currencySymbol?.length > 10
                    ? item.currencySymbol?.slice(0, 8) + '...'
                    : item.currencySymbol}
                </Text>
              </View>
              <View style={[style.amountWrap, {alignItems: endAlign}]}>
                <Text
                  style={{
                    ...style.tokenBalance,
                    color: theme.text,
                    textAlign,
                  }}>
                  {item.currencySymbol == 'BTC'
                    ? item.balance?.toFixed(6)
                    : item.currencySymbol == 'BNB'
                    ? item.balance?.toFixed(4)
                    : item.currencySymbol == 'ETH'
                    ? item.balance?.toFixed(5)
                    : item.currencySymbol == 'TRX'
                    ? item.balance?.toFixed(3)
                    : item.balance?.toFixed(3)}
                </Text>
              </View>
            </View>
            <View style={[style.rowBottom, {flexDirection: rowDirection}]}>
              <View style={[style.fiatLeftWrap, {flexDirection: rowDirection}]}>
                <Text
                  style={[style.fiatValue, {textAlign}]}>
                  {defaultCurrency}
                  {parseTokenFiatPrice(item.fiatVal).toFixed(2)}
                </Text>

                {/* <Text
                  style={{
                    ...style.changeText,
                    color: item.change > 0 ? Colors.GREEN : Colors.RED,
                  }}>
                  {item.change > 0 && '+'}
                  {item.change != '' ? item.change + '%' : ''}
                </Text> */}
              </View>
              <View style={[style.fiatRightWrap, {alignItems: endAlign}]}>
                <View
                  style={{
                    alignSelf: endAlign,
                  }}>
                  <>
                    <Text
                      style={[style.fiatTotal, {textAlign}]}>
                      {defaultCurrency}
                      {(
                        item.balance * parseTokenFiatPrice(item?.fiatVal)
                      ).toFixed(2)}
                    </Text>
                  </>
                </View>
              </View>
            </View>
          </View>
        </View>
      </AppTouchable>
    );
  };
  return (
    <>
      <AppLoader loading={loading} />
      <View style={{flex: 1, backgroundColor: theme.background}}>
        <AppMainHeader name={'Receive'} leftImage={'backMain'} />
        <View style={style.container}>
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          enableResetScrollToCoords={false}
          contentContainerStyle={style.contentContainer}>
          <View style={style.searchWrap}>
            <View style={style.searchInner}>
              <Search onChangeText={onChangeSearch} value={searchQuery} />
            </View>
          </View>

          <View style={style.listWrapper}>
            {filterdData.length > 0 ? (
              <FlatList
                data={filterdData}
                showsVerticalScrollIndicator={false}
                renderItem={_renderItem}
                keyExtractor={keyExtractor}
                initialNumToRender={12}
                maxToRenderPerBatch={10}
                windowSize={7}
                removeClippedSubviews={true}
              />
            ) : !loading ? (
              <View>
                <Text style={style.emptyText}>No Assets Found !</Text>
              </View>
            ) : null}
          </View>
        </KeyboardAwareScrollView>
        </View>
      </View>
    </>
  );
};

export default ReceiveList;
