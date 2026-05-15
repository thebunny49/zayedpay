import React, {useCallback, useContext, useState, useEffect} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  FlatList,
  TouchableWithoutFeedback,
  ActivityIndicator,
} from 'react-native';
import {Colors} from '../../../Global/Theme/Colors';
import themeContext from '../../../Global/Theme/themeContext';
import {RadioButton} from 'react-native-paper';
import Search from '../../../Global/Components/Search';
import {Fonts} from '../../../assets/Fonts/Fonts';
import AppHeader from '../../../Global/Components/AppHeader';
import {useSelector, useDispatch} from 'react-redux';
import {setDefaultCurrency} from '../../../Redux/Actions/walletDetailsAction';
import {fiatDataList} from '../../../BlockChainActions/WalletDatas';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../localization/DirectionProvider';

const SelectFiatCurrency = props => {
  //theme config
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {rowDirection, textAlign, isRtl} = useDirection();
  const dispatch = useDispatch();
  const defaultCurrencyRedux = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );

  const [defaultCode, setDefaultCode] = useState('');
  const [fiatData, setFiatData] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  //for search bar
  const onChangeSearch = query => setSearchQuery(query);

  //for search function
  const [searchQuery, setSearchQuery] = useState('');
  const [state, setState] = useState({
    data: [],
    loading: false,
  });
  const {data} = state;
  const filterdData = searchQuery
    ? data.filter(item => {
        const itemData = item.symbol.toUpperCase();
        const textData = searchQuery.toUpperCase();
        return itemData.indexOf(textData) > -1;
      })
    : fiatData;
  //

  useEffect(() => {
    get_fiat_api();
    getDefaultCurrency();
  }, [defaultCurrencyRedux]);

  const get_fiat_api = () => {
    setFiatData(fiatDataList);

    setTimeout(() => {
      setState({data: fiatDataList});
    }, 3000);
  };

  //get DefaultCurrency from db
  const getDefaultCurrency = () => {
    setDefaultCode(defaultCurrencyRedux?.Code);
  };

  //local db to save defaultCurrency status
  const savedefaultCurrency = value => {
    // console.log(value[0] != undefined ? value[0] : '', 'value');
    dispatch(setDefaultCurrency(value));
  };

  const keyExtractor = useCallback((item, index) => index.toString(), []);

  const _renderItem = ({item, index}) => {
    return (
      <TouchableWithoutFeedback
        onPress={() => {
          savedefaultCurrency(item);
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
            flexDirection: rowDirection,
            alignItems: 'center',
            paddingHorizontal: 10,
            paddingVertical: 10,
            marginHorizontal: 20,
            marginTop: 5,
          }}>
          <View
            style={{
              flex: 0.15,
            }}>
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
              <Text
                style={{
                  fontFamily: Fonts.semiBold,
                  color: theme.text,
                  textAlign: 'center',
                }}>
                {item.Code}
              </Text>
            </View>
          </View>
            <View style={{flex: 0.85}}>
            <View style={{flexDirection: rowDirection, alignItems: 'center'}}>
              <View
                style={{
                  flex: 0.8,
                  flexDirection: rowDirection,
                  alignItems: 'center',
                }}>
                <Text
                  style={{
                    fontFamily: Fonts.semiBold,
                    color: theme.text,
                    textAlign,
                  }}>
                  {item.symbol}
                </Text>
                <Text
                  style={{
                    marginHorizontal: 5,
                    fontFamily: Fonts.semiBold,
                    color: Colors.GREY,
                    textAlign,
                  }}>
                  - {item.Name}
                </Text>
              </View>
              <View style={{flex: 0.2}}>
                <View style={{alignSelf: isRtl ? 'flex-start' : 'flex-end'}}>
                  <RadioButton
                    value="first"
                    status={defaultCode == item.Code ? 'checked' : 'unchecked'}
                    uncheckedColor={Colors.GREY}
                    onPress={() => {
                      savedefaultCurrency(item);
                    }}
                    color={theme.text}
                  />
                </View>
              </View>
            </View>
          </View>
        </View>
      </TouchableWithoutFeedback>
    );
  };
  return (
    <>
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: Colors.PRIMARY,
        }}
      />

      <AppHeader name={t('fiat.title')} leftImage={'back'} />
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: theme.background,
        }}>
        <View style={{marginTop: 10, marginHorizontal: 20}}>
          <Search onChangeText={onChangeSearch} value={searchQuery} />
        </View>

        <View style={{marginTop: 5}} />
        {filterdData.length == 0 && refreshing == false && (
          <View
            style={{flex: 1, alignSelf: 'center', justifyContent: 'center'}}>
            <Text
              style={{
                fontFamily: Fonts.semiBold,
                fontSize: 14,
                color: theme.text,
              }}>
              {t('fiat.noCurrenciesFound')}
            </Text>
          </View>
        )}

        {filterdData.length == 0 && refreshing == true ? (
          <View style={{alignItems: 'center'}}>
            <ActivityIndicator color={theme.text} size="large" />
          </View>
        ) : (
          <FlatList
            data={filterdData}
            showsVerticalScrollIndicator={false}
            renderItem={_renderItem}
            keyExtractor={keyExtractor}
          />
        )}
      </SafeAreaView>
    </>
  );
};

export default SelectFiatCurrency;
