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
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import Search from '../../../../Global/Components/Search';
import isEmpty from '../../../../Global/Helper/isEmpty';
import ToggleSwitch from 'toggle-switch-react-native';
import {useFocusEffect} from '@react-navigation/native';
import uuid from 'react-native-uuid';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppMainHeader from '../../../../Global/Components/AppMainHeader';
import {
  addValuestoArrofObj,
  deleteObjectFromArray,
  updateArrValuePosition,
  updateInnerArray,
  updateObjectProperty,
} from '../../../../Global/Helper/HelperJSFunc';
import {useDispatch, useSelector} from 'react-redux';
import {
  getCustomTokenNetworks,
} from '../../../../BlockChainActions/Wallet';
import {CurrencyImages} from '../../../../assets/Images/CurrencyImages';
import {addWallet} from '../../../../Redux/Actions/walletDetailsAction';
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
  const [tokenList, setTokenList] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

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
        return itemData.includes(textData) || itemData2.includes(textData);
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
    <>
      <SafeAreaView style={style.topSafeArea} />
      <SafeAreaView style={style.container}>
        <AppMainHeader
          name={'Manage Assets'}
          leftImage={'backMain'}
          rightImage={addCustomTokenOptionVisible ? 'AddTokens' : ''}
        />
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={style.contentContainer}>
          <View style={style.searchWrap}>
            <View style={style.searchInner}>
              <Search onChangeText={onChangeSearch} value={searchQuery} />
            </View>
          </View>

          {filterdData.length == 0 && refreshing == false && (
            <View style={style.emptyWrap}>
              <Text style={style.emptyTitle}>No Assets Found !</Text>
            </View>
          )}

          {filterdData.length == 0 && refreshing == true ? (
            <View style={style.loaderWrap}>
              <ActivityIndicator color={theme.text} size="large" />
            </View>
          ) : (
            <FlatList
              data={filterdData}
              keyExtractor={(item, index) =>
                `${item?.contractAddress || item?.currencySymbol || index}`
              }
              showsVerticalScrollIndicator={false}
              contentContainerStyle={style.listContent}
              renderItem={({item, index}) => (
                <TouchableOpacity activeOpacity={0.95} style={style.tokenCard}>
                  <View style={style.leftCol}>
                    <View style={style.tokenIconOuter}>
                      {CurrencyImages(
                        item?.imgUrl || '',
                        item?.tokenType,
                        item?.currencySymbol,
                      )}
                    </View>
                  </View>
                  <View style={style.rightCol}>
                    <View style={style.rowTop}>
                      <View style={style.nameWrap}>
                        <Text style={style.currencySymbolTxt}>
                          {!isEmpty(item?.currencySymbol)
                            ? item?.currencySymbol
                            : item?.currency}
                        </Text>
                      </View>

                      {!isEmpty(item?.contractAddress) && (
                        <View style={style.tokenTypeBadge}>
                          <Text style={style.tokenTypeTxt}>
                            {item?.tokenType}
                          </Text>
                        </View>
                      )}
                    </View>

                    <View style={style.rowBottom}>
                      <Text style={style.currencyNameTxt}>
                        {item?.currencyName}
                      </Text>
                      <View style={style.toggleWrap}>
                        <ToggleSwitch
                          isOn={item?.enabledStatus}
                          onColor={theme.primary || Colors.PRIMARY}
                          offColor={'#D1D5DB'}
                          circleColor={theme.background}
                          size="medium"
                          onToggle={value => toggleFunction(item, index, value)}
                        />
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              )}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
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
    </>
  );
};

export default TokenList;

const styles = theme =>
  StyleSheet.create({
    topSafeArea: {
      flex: 0,
      backgroundColor: Colors.PRIMARY,
    },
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
    listContent: {
      paddingBottom: 10,
    },
    loaderWrap: {
      alignItems: 'center',
      marginTop: 16,
    },
    emptyWrap: {
      marginTop: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyTitle: {
      fontFamily: Fonts.Bold,
      fontSize: 14,
      color: Colors.GREY,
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
      backgroundColor:
        theme.theme === 'dark' ? theme.PrimaryCardColor : Colors.CARDCOLOR,
    },
    leftCol: {
      flex: 0.18,
      alignItems: 'center',
      justifyContent: 'center',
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
      justifyContent: 'space-between',
    },
    nameWrap: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    currencyNameTxt: {
      fontSize: 12,
      color: Colors.GREY,
      fontFamily: Fonts.semiBold,
      flex: 1,
      paddingRight: 8,
    },
    currencySymbolTxt: {
      fontSize: 16,
      color: theme.text,
      fontFamily: Fonts.Bold,
    },
    tokenTypeBadge: {
      marginLeft: 6,
      borderRadius: 6,
      paddingHorizontal: 6,
      paddingVertical: 3,
      backgroundColor: Colors.PRIMARY,
    },
    tokenTypeTxt: {
      fontSize: 10,
      color: Colors.WHITE,
      fontFamily: Fonts.semiBold,
    },
    toggleWrap: {
      alignItems: 'flex-end',
      justifyContent: 'center',
    },
  });
