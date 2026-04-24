import React, {useContext, useState} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import Search from '../../../../Global/Components/Search';
import isEmpty from '../../../../Global/Helper/isEmpty';
import ToggleSwitch from 'toggle-switch-react-native';
import {useFocusEffect} from '@react-navigation/native';
import uuid from 'react-native-uuid';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppHeader from '../../../../Global/Components/AppHeader';
import {
  addValuestoArrofObj,
  deleteObjectFromArray,
  updateArrValuePosition,
  updateInnerArray,
  updateObjectProperty,
} from '../../../../Global/Helper/HelperJSFunc';
import {useDispatch, useSelector} from 'react-redux';
import {
  fetchBalanceAndOtherDetails,
  getCustomTokenNetworks,
  getTokenList,
} from '../../../../BlockChainActions/Wallet';
import {CurrencyImages} from '../../../../assets/Images/CurrencyImages';
import {addWallet} from '../../../../Redux/Actions/walletDetailsAction';
import {WalletConstants} from '../../../../config/Wallet/WalletConstants';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {getTokenListApi} from './Actions';

const TokenList = props => {
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);
  const dispatch = useDispatch();
  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const defaultCurrencyRedux = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );
  const [tokenList, setTokenList] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [load, setLoad] = useState(false);

  const [addCustomTokenOptionVisible, setAddCustomTokenOptionVisible] =
    useState(false);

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
        const itemData = item.currencyName.toUpperCase();
        const itemData2 = item?.currencySymbol?.toUpperCase();

        const textData = searchQuery.toUpperCase();
        return itemData.indexOf(textData) || itemData2.indexOf(textData);
      })
    : tokenList;

  useFocusEffect(
    React.useCallback(() => {
      token_list_func();
      network_list_func();
      return () => {
        setTokenList([]);
        setState({data: [], loading: false});
      };
    }, []),
  );

  useFocusEffect(
    React.useCallback(() => {
      if (!isEmpty(walletList)) {
        token_list_func();
      }
      const unsubscribe = props.navigation.addListener('beforeRemove', () => {
        deleteCustomToken();
      });
      return () => {
        unsubscribe();
      };
    }, [props?.navigation, walletList]),
  );

  //check network list for display Add Custom Token Btn
  const network_list_func = async () => {
    const {data} = await getCustomTokenNetworks();
    const isNetworkExist = walletList[selectedWalletIndex]?.some(item1 =>
      data?.some(item2 => item1?.currencyName === item2?.currencyName),
    );
    if (isNetworkExist) {
      setAddCustomTokenOptionVisible(true);
    } else {
      setAddCustomTokenOptionVisible(false);
    }
  };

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
      setTokenList([...defaultList, ...customArr]);
      setState({data: [...defaultList, ...customArr], loading: false});
    }
  };

  const toggleFunction = async (tokenItem, index, value) => {
    // console.log(tokenItem, 'tokenItem', index, 'index', value, 'value');
    global.homeListLoader = true;
    if (value == true) {
      enableassets(tokenItem, index);
    } else {
      disable_coin(tokenItem);
    }
  };

  const enableassets = async (item, value) => {
    let walletArr = walletList[selectedWalletIndex];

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
      } else {
        walletArr.push(params);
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
      // console.log('newArrayofArrays+++', newArrayofArrays);
      dispatch(addWallet(newArrayofArrays));

      // console.log('walletList+++', walletList);

      positionUpdated.map((walletListItem, walletListIndex) => {
        if (params?.contractAddress == '') {
          if (walletListItem.currencySymbol == params.currencySymbol) {
            let newArray = updateObjectProperty(
              newArrayofArrays,
              selectedWalletIndex,
              walletListIndex,
              'enabledStatus',
              true,
            );
            dispatch(addWallet(newArray));
          }
        } else {
          if (walletListItem.contractAddress == params.contractAddress) {
            let newArray = updateObjectProperty(
              newArrayofArrays,
              selectedWalletIndex,
              walletListIndex,
              'enabledStatus',
              true,
            );
            dispatch(addWallet(newArray));

            console.log('newArray+++++++----', newArray);
          }
        }
      });
    }
  };

  const disable_coin = async tokenItem => {
    walletList[selectedWalletIndex]?.map((item, index) => {
      if (
        item?.currencySymbol == tokenItem?.currencySymbol &&
        item?.contractAddress == tokenItem?.contractAddress
      ) {
        let newArray = updateObjectProperty(
          walletList,
          selectedWalletIndex,
          index,
          'enabledStatus',
          false,
        );
        dispatch(addWallet(newArray));
      }
    });
  };

  const deleteCustomToken = () => {
    let deleteCustomArr = walletList[selectedWalletIndex].filter(
      item => item.isCustomToken && !item.enabledStatus,
    );
    if (!isEmpty(deleteCustomArr)) {
      deleteCustomArr?.map((item, index) => {
        let newArray = deleteObjectFromArray(walletList, item?._id);
        dispatch(addWallet(newArray));
      });
    }
  };
  // console.log(filterdData.length, 'filterdData.length++++');

  return (
    <SafeAreaView style={style.container}>
      <AppHeader
        name={'Manage Assets'}
        leftImage={'back'}
        rightImage={addCustomTokenOptionVisible ? 'AddTokens' : ''}
      />
      <KeyboardAwareScrollView showsVerticalScrollIndicator={false}>
        <Search onChangeText={onChangeSearch} value={searchQuery} />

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
            renderItem={({item, index}) => (
              <View
                style={{
                  flex: 1,
                  // Try setting `flexDirection` to `"row"`.
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginHorizontal: 20,
                  marginVertical: 20,
                  marginTop: 10,
                }}>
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
                        <Text style={style.tokenTypeTxt}>
                          {item?.tokenType}
                        </Text>
                      </View>
                    )}
                  </View>

                  <Text style={style.currencyNameTxt}>
                    {item?.currencyName}
                  </Text>
                </View>
                <View
                  style={{
                    flex: 1,
                    alignItems: 'flex-end',
                  }}>
                  <ToggleSwitch
                    isOn={item?.enabledStatus}
                    onColor={theme.primary}
                    offColor={Colors.GREY}
                    circleColor={theme.background}
                    size="medium"
                    onToggle={value => toggleFunction(item, index, value)}
                  />
                </View>
              </View>
            )}
            refreshControl={
              <RefreshControl
                refreshing={load}
                onRefresh={() => {
                  token_list_func();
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
