import React, {useContext, useState} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';

import ToggleSwitch from 'toggle-switch-react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import uuid from 'react-native-uuid';
import {useDispatch, useSelector} from 'react-redux';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import themeContext from '../../../Global/Theme/themeContext';
import {Colors} from '../../../Global/Theme/Colors';
import Search from '../../../Global/Components/Search';
import isEmpty from '../../../Global/Helper/isEmpty';
import {Fonts} from '../../../assets/Fonts/Fonts';
import AppHeader from '../../../Global/Components/AppHeader';
import {
  addValuestoArrofObj,
  addValuestoArrofObjs,
  deleteObjectFromArray,
  updateArrValuePosition,
  updateInnerArray,
  updateObjectProperty,
} from '../../../Global/Helper/HelperJSFunc';
import {
  fetchBalanceAndOtherDetails,
  getCustomTokenNetworks,
  getTokenList,
} from '../../../BlockChainActions/Wallet';
import {CurrencyImages} from '../../../assets/Images/CurrencyImages';
import {
  addCurrencyDetails,
  addWallet,
  searchTokenbased,
} from '../../../Redux/Actions/walletDetailsAction';
import {WalletConstants} from '../../../config/Wallet/WalletConstants';
import {importWallet} from '../../../Redux/Actions/importWalletAction';
import {getTokenListApi} from './WalletTokens/Actions';
import {updateCurrencyData} from '../../../api/Actions';
import {sleep} from '../../../Global/Helper/Sleep';

const TokenList = props => {
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const defaultCurrencyRedux = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );

  const setWalletDetailsinRedux = item => dispatch(addCurrencyDetails(item));

  const [refreshing, setRefreshing] = useState(false);

  //for search bar
  const onChangeSearch = query => setSearchQuery(query);

  //for search function
  const [searchQuery, setSearchQuery] = useState('');
  const [searchToken, setSearchToken] = useState([]);
  const [state, setState] = useState({
    data: [],
    loading: false,
  });
  const {data} = state;

  const filterdData = searchQuery
    ? data.filter(item => {
        const itemData = item.currencyName.toUpperCase();
        const itemData2 = item?.currencySymbol?.toUpperCase();

        const textData = searchQuery.toUpperCase();
        return itemData.includes(textData) || itemData2.includes(textData);
      })
    : searchToken;

  useFocusEffect(
    React.useCallback(() => {
      token_list_func();
    }, []),
  );

  const token_list_func = async () => {
    // const {data} = await getTokenList();
    setRefreshing(true);
    const {data, status} = await getTokenListApi();
    setRefreshing(false);
    // console.log('data++++', data);
    if (status) {
      let defaultList = addValuestoArrofObj(
        data,
        walletList[selectedWalletIndex],
      );
      let customArr = walletList[selectedWalletIndex]?.filter(
        item => item.isCustomToken,
      );
      const {currencyList = []} = await getFiatPriceandImage(defaultList);
      setSearchToken([...currencyList, ...customArr]);
      setState({data: [...currencyList, ...customArr], loading: false});
    }
  };

  const getFiatPriceandImage = async data => {
    try {
      let partDta = [];
      data?.map((item, index) => {
        partDta.push({
          contractAddress: item?.contractAddress,
          currencySymbol: item?.currencySymbol,
          imgUrl: item?.imgUrl,
          fiatVal: item?.fiatVal,
          capId: item?.capId,
        });
      });
      let params = {
        fiatSymbol: defaultCurrencyRedux?.symbol,
        walletArr: partDta,
      };
      // console.log(params, 'params');
      if (!isEmpty(params?.walletArr)) {
        const {currencyListRes = []} = await updateCurrencyData(params);
        for (var c = 0; c < data.length; c++) {
          data[c].imgUrl =
            currencyListRes[c]?.imgUrl == '' ? '' : currencyListRes[c]?.imgUrl;
          data[c].fiatVal = currencyListRes[c]?.fiatVal ?? data[c]?.fiatVal ?? 0;
        }
        return {
          currencyList: data,
        };
      } else {
        return {
          currencyList: [],
        };
      }
    } catch (err) {
      console.log(err, 'err on getFiatPriceandImage');
      return {
        currencyList: Array.isArray(data) ? data : [],
      };
    }
  };

  const toggleFunction = async (tokenItem, index) => {
    global.homeListLoader = true;
    if (
      tokenItem?.tokenType == 'BEP20' ||
      tokenItem?.tokenType == 'ERC20' ||
      tokenItem?.tokenType == 'TRC20'
    ) {
      enableassets(tokenItem, index);
    }
  };

  const enableassets = async (item, value) => {
    let walletArr = walletList[selectedWalletIndex];

    console.log(walletList[selectedWalletIndex], 'walettList index ');

    const filteredWallet =
      item?.tokenType == 'TRC20'
        ? walletArr?.filter((item2, index2) => {
            if (item2?.tokenType == 'TRC20') {
              return item2;
            }
          })
        : [];

    let params = {
      _id: uuid.v4(),
      walletName: walletArr[0]?.walletName,
      walletType: walletArr[0]?.walletType,
      walletaddress: !isEmpty(filteredWallet)
        ? filteredWallet[0]?.walletaddress
        : walletArr[0]?.walletaddress,
      privKey: !isEmpty(filteredWallet)
        ? filteredWallet[0]?.privKey
        : walletArr[0]?.privKey,
      mnemonic: !isEmpty(walletArr[0]?.mnemonic) ? walletArr[0]?.mnemonic : '',
      path: walletArr[0]?.path,
      publicKey: walletArr[0]?.publicKey,
      currencySymbol: item?.currencySymbol,
      currencyName: item?.currencyName,
      tokenType: item?.tokenType,
      contractAddress: item?.contractAddress,
      enabledStatus: true,
      isCustomToken: item?.isCustomToken,
      decimal: item?.decimal,
      balance: item?.balance,
      accurateBal: item?.accurateBal,
      fiatVal: item?.fiatVal,
      change: item?.change,
      imgUrl: item?.imgUrl,
      capId: item?.capId,
      chainId: item?.chainId,
      evmType: item?.evmType,
    };

    console.log(params, 'params++++selectCurrency');

    const checkSymbol = obj => obj.currencySymbol === params.currencySymbol;
    const checkContractAddress = obj =>
      obj.contractAddress === params.contractAddress;

    const filteredSymbol = walletArr?.some(checkSymbol);
    const filterContractAddress = walletArr?.some(checkContractAddress);

    const checkExist =
      params?.contractAddress == '' ? filteredSymbol : filterContractAddress;

    if (!checkExist) {
      if (!isEmpty(item?.capId)) {
        walletArr.push(params);
        await sleep(200);
        setWalletDetailsinRedux(params);
      } else {
        walletArr.push(params);
        await sleep(200);
        setWalletDetailsinRedux(params);
      }

      let newArrayofArrays = updateInnerArray(
        walletList,
        selectedWalletIndex,
        walletArr,
      );
      dispatch(addWallet(newArrayofArrays));
    } else if (checkExist) {
      const oldindex =
        params?.contractAddress == ''
          ? walletArr?.findIndex(
              obj => obj.currencySymbol === params.currencySymbol,
            )
          : walletArr?.findIndex(
              obj => obj.contractAddress === params.contractAddress,
            );

      // console.log('oldindex++++', oldindex);

      const positionUpdated = updateArrValuePosition(
        walletArr,
        oldindex,
        walletArr?.length - 1,
      );
      // console.log('positionUpdated+++', positionUpdated);
      let newArrayofArrays = updateInnerArray(
        walletList,
        selectedWalletIndex,
        positionUpdated,
      );
      dispatch(addWallet(newArrayofArrays));

      // console.log('walletList+++', walletList);
    }
    await sleep(1000);
    navigation.navigate('WalletHistory');
  };

  const _renderSearchToken = ({item, index}) => {
    return (
      <View
        style={{
          flex: 1,
          // Try setting `flexDirection` to `"row"`.
          flexDirection: 'row',
          alignItems: 'center',
          marginHorizontal: 10,
          marginVertical: 20,
          marginTop: 10,
        }}>
        <TouchableOpacity
          onPress={() => {
            toggleFunction(item, index);
          }}
          style={{flexDirection: 'row'}}>
          <View style={{flex: 0.8}}>
            <View
              style={{
                backgroundColor: Colors.GREY,
                borderRadius: 50,
                alignSelf: 'center',
                justifyContent: 'center',
                alignItems: 'center',
                width: 40,
                height: 40,
              }}>
              {CurrencyImages(
                isEmpty(item?.imgUrl)
                  ? ''
                  : `${WalletConstants.apiURl}/${item?.imgUrl}`,
                item?.tokenType,
                item?.currencySymbol,
              )}
            </View>
          </View>
          <View style={{flex: 3}}>
            <View style={{flexDirection: 'row'}}>
              <Text style={style.currencySymbolTxt}>
                {!isEmpty(item?.currencySymbol)
                  ? item?.currencySymbol
                  : item?.currency}
              </Text>

              {!isEmpty(item?.contractAddress) && (
                <View
                  style={{
                    backgroundColor: Colors.PRIMARY,
                    marginHorizontal: 5,
                    borderRadius: 5,
                    alignSelf: 'center',
                    padding: 2,
                  }}>
                  <Text style={style.tokenTypeTxt}>{item?.tokenType}</Text>
                </View>
              )}
            </View>

            <Text style={style.currencyNameTxt}>{item?.currencyName}</Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={style.container}>
      <AppHeader name={'Search'} leftImage={'back'} />
      <KeyboardAwareScrollView style={{marginTop: 10}}>
        <Search
          onChangeText={onChangeSearch}
          backgroundColor={theme.PrimaryCardColor}
          placeholderTextColor={theme.text}
          iconColor={theme.text}
          borderRadius={12}
          value={searchQuery}
          marginHorizontal={20}
        />

        {filterdData.length == 0 && refreshing == false && (
          <View
            style={{flex: 1, alignSelf: 'center', justifyContent: 'center'}}>
            <Text
              style={{
                fontFamily: Fonts.semiBold,
                fontSize: 14,
                color: Colors.GREY,
              }}>
              No Datas Found !
            </Text>
          </View>
        )}

        <View style={{marginTop: 10}} />
        {filterdData.length == 0 && refreshing == true ? (
          <View style={{alignItems: 'center'}}>
            <ActivityIndicator color={theme.text} size="large" />
          </View>
        ) : (
          <FlatList
            data={filterdData}
            showsVerticalScrollIndicator={false}
            renderItem={_renderSearchToken}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => {
                  Refresh();
                }}
                progressBackgroundColor={Colors.PRIMARY}
                colors={[Colors.BLACK]}
              />
            }
          />
        )}
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

export default TokenList;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    multiTxt: {
      fontFamily: Fonts.Medium,
      fontSize: 18,
      marginHorizontal: 20,
      alignSelf: 'center',
      color: theme.text,
    },
    cardView: {
      flexDirection: 'row',
      marginTop: '8%',
    },
    currencyName: {
      fontFamily: Fonts.Medium,
      fontSize: 18,
      alignSelf: 'center',
      marginHorizontal: 20,
      color: theme.text,
    },
    flex: {
      flexDirection: 'row',
    },
    logoStyle: {
      width: 30,
      height: 30,
      borderRadius: 20,
    },
    cardContainer: {
      width: '100%',
      alignSelf: 'center',
    },
    flatListView2: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 15,
    },
    flatListView: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: '3%',
      padding: 10,
    },
    IcnView: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: '2%',
      marginHorizontal: 20,
    },
    customTokenTxt: {
      fontSize: 14,
      color: Colors.GREY,
      fontFamily: Fonts.Bold,
    },
    currencyNameTxt: {
      fontSize: 12,
      color: Colors.GREY,
      fontFamily: Fonts.semiBold,
    },
    currencySymbolTxt: {
      fontSize: 16,
      color: theme.text,
      fontFamily: Fonts.semiBold,
    },
    tokenTypeTxt: {
      fontSize: 10,
      color: Colors.WHITE,
      fontFamily: Fonts.semiBold,
    },
  });
