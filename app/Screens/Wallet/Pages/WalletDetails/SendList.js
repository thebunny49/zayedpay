import React, {useCallback, useContext, useState} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import {Colors} from '../../../../Global/Theme/Colors';
import themeContext from '../../../../Global/Theme/themeContext';
import {useDispatch, useSelector} from 'react-redux';
import Search from '../../../../Global/Components/Search';
import {useFocusEffect} from '@react-navigation/native';
import {addCurrencyDetails} from '../../../../Redux/Actions/walletDetailsAction';
import {useNavigation} from '@react-navigation/native';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppHeader from '../../../../Global/Components/AppHeader';
import {CurrencyImages} from '../../../../assets/Images/CurrencyImages';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {WalletConstants} from '../../../../config/Wallet/WalletConstants';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';

const SendList = props => {
  //theme config
  const theme = useContext(themeContext);
  const navigation = useNavigation();

  const defaultCurrencyRedux = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );

  const [balValStatus, setBalValStatus] = useState(false);
  const [defaultCurrency, setDefaultCurrency] = useState('');
  //for search bar
  const onChangeSearch = query => setSearchQuery(query);
  //for search function
  const [searchQuery, setSearchQuery] = useState('');
  const [state, setState] = useState({
    data: [],
    loading: false,
  }); // only one data source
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

  const currencyListFromRedux = useSelector(
    state => state.selectedCurrencyListReducer.selectedList,
  );

  useFocusEffect(
    React.useCallback(() => {
      setState({
        data: currencyListFromRedux,
        loading: false,
      });
      let sum = 0;
      for (let i = 0; i < currencyListFromRedux.length; i++) {
        sum += currencyListFromRedux[i].balance;
      }

      // console.log('sum', sum);
      if (sum > 0) {
        if (!isEmpty(defaultCurrencyRedux)) {
          getDefaultCurrency();
        }

        setBalValStatus(true);
      } else {
        setBalValStatus(false);
      }
      return () => {};
    }, [defaultCurrencyRedux]),
  );

  //get DefaultCurrency from db
  const getDefaultCurrency = () => {
    setDefaultCurrency(defaultCurrencyRedux?.Code);
  };

  const keyExtractor = useCallback((item, index) => index.toString(), []);

  const _renderItem = ({item, index}) => {
    return (
      <TouchableOpacity
        onPress={() => {
          setWalletDetailsinRedux(item);
          navigation.navigate('WalletSend');
        }}>
        <View
          style={{
            backgroundColor:
              theme.theme == 'dark'
                ? theme.PrimaryCardColor
                : theme.cardBackground,
            borderRadius: 5,
            elevation: 1,
            shadowColor: Colors.GREY,
            shadowOffset: {width: 0, height: 2},
            marginBottom: 10,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 10,
            paddingVertical: 10,
            marginHorizontal: 20,
            marginTop: 2,
          }}>
          <View style={{flex: 0.15}}>
            <View
              style={{
                backgroundColor: Colors.GREY,
                borderRadius: 50,
                alignSelf: 'center',
                justifyContent: 'center',
                alignItems: 'center',
                width: 35,
                height: 35,
              }}>
              {CurrencyImages(
                item?.imgUrl == ''
                  ? ''
                  : WalletConstants.apiURl + '/' + item?.imgUrl,
                item?.tokenType,
                item?.currencySymbol,
              )}
            </View>
          </View>
          <View style={{flex: 0.8}}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <View style={{flex: 0.5}}>
                <Text
                  style={{
                    fontFamily: Fonts.Bold,
                    color: theme.text,
                    textAlign: 'left',
                    fontSize: 14,
                  }}>
                  {item.currencySymbol?.length > 10
                    ? item.currencySymbol?.slice(0, 8) + '...'
                    : item.currencySymbol}
                </Text>
              </View>
              <View style={{flex: 0.5}}>
                <View
                  style={{
                    alignSelf: 'flex-end',
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}>
                  <Text
                    style={{
                      fontFamily: Fonts.Bold,
                      color: theme.text,
                      fontSize: 14,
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
            </View>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <View
                style={{
                  flex: 0.5,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}>
                <Text
                  style={{
                    fontFamily: Fonts.semiBold,
                    color: Colors.GREY,
                    textAlign: 'left',
                    fontSize: 12,
                  }}>
                  {defaultCurrency}
                  {isNaN(parseFloat(item.fiatVal).toFixed(2)) == false
                    ? parseFloat(item.fiatVal).toFixed(2)
                    : 0}
                </Text>

                <Text
                  style={{
                    fontFamily: Fonts.semiBold,
                    color: item.change > 0 ? Colors.GREEN : Colors.RED,
                    marginHorizontal: 5,
                    fontSize: 12,
                  }}>
                  {item.change > 0 && '+'}
                  {item.change != '' ? item.change + '%' : ''}
                </Text>
              </View>
              <View style={{flex: 0.5}}>
                <View
                  style={{
                    alignSelf: 'flex-end',
                  }}>
                  <>
                    <Text
                      style={{
                        fontFamily: Fonts.semiBold,
                        color: Colors.GREY,
                        fontSize: 12,
                      }}>
                      {defaultCurrency}
                      {(item.balance * parseFloat(item?.fiatVal)).toFixed(2)}
                    </Text>
                  </>
                </View>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };
  return (
    <>
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: theme.background,
        }}
      />

      <AppHeader name={'Send'} leftImage={'back'} />
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: theme.background,
        }}>
        <KeyboardAwareScrollView showsVerticalScrollIndicator={false}>
          <View style={{marginBottom: 10, marginTop: 10}}>
            <View style={{marginHorizontal: 20}}>
              <Search onChangeText={onChangeSearch} value={searchQuery} />
            </View>
          </View>

          <View style={{flex: 1}}>
            {filterdData.length != 0 && balValStatus != false ? (
              <FlatList
                data={filterdData}
                showsVerticalScrollIndicator={false}
                renderItem={_renderItem}
                keyExtractor={keyExtractor}
                initialNumToRender={10}
                maxToRenderPerBatch={5}
                updateCellsBatchingPeriod={30}
                removeClippedSubviews={false}
              />
            ) : (
              <View>
                <Text
                  style={{
                    color: Colors.GREY,
                    fontFamily: Fonts.Bold,
                    fontSize: 14,
                    alignSelf: 'center',
                    marginTop: 20,
                  }}>
                  No Assets Found !
                </Text>
              </View>
            )}
          </View>
        </KeyboardAwareScrollView>
      </SafeAreaView>
    </>
  );
};

export default SendList;
