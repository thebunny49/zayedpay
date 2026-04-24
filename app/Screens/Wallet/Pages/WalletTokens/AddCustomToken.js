import React, {useContext, useState, useRef, useEffect} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  Image,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import {Colors} from '../../../../Global/Theme/Colors';
import {Images} from '../../../../assets/Images/Images';
import themeContext from '../../../../Global/Theme/themeContext';
import Icon from 'react-native-vector-icons/AntDesign';
import RBSheet from 'react-native-raw-bottom-sheet';
import Search from '../../../../Global/Components/Search';
import Clipboard from '@react-native-clipboard/clipboard';
import {useDispatch, useSelector} from 'react-redux';
import {RadioButton} from 'react-native-paper';
import isEmpty from '../../../../Global/Helper/isEmpty';
import AppButton from '../../../../Global/Components/AppButton';
import AppInput from '../../../../Global/Components/AppInput';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppLoader from '../../../../Global/Components/AppLoader';
import AppHeader from '../../../../Global/Components/AppHeader';
import {
  fetchBalanceAndOtherDetails,
  getTokenInfo,
  getTokenList,
} from '../../../../BlockChainActions/Wallet';
import Toast from 'react-native-simple-toast';
import {addWallet} from '../../../../Redux/Actions/walletDetailsAction';
import uuid from 'react-native-uuid';
import {updateInnerArray} from '../../../../Global/Helper/HelperJSFunc';
import {getMarkCapId} from '../../../../FiatActions/CoinmarketCap';
import {CurrencyImages} from '../../../../assets/Images/CurrencyImages';
import {WalletConstants} from '../../../../config/Wallet/WalletConstants';

const AddCustomToken = props => {
  //theme config
  const theme = useContext(themeContext);
  const refRBSheet = useRef();
  const dispatch = useDispatch();
  const [contractAddress, setContractAddress] = useState('');
  const [tokenName, setTokenName] = useState('');
  const [tokenSymbol, setTokenSymbol] = useState('');
  const [imgUrl, setImgUrl] = useState('');
  const [decimals, setDecimals] = useState('');
  const [isLoading, setLoader] = useState('');
  const [walletType, setWalletType] = useState('');
  const [timer, setTimer] = useState(null);
  const [tokenType, setTokenType] = useState('');
  const [evmType, setEvmType] = useState('');
  const [netWorkName, setNetWorkName] = useState('');
  const [capId, setCapId] = useState('');

  const walletList = useSelector(state => state.walletReducer.walletList);
  const defaultCurrencyRedux = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );
  const currencyListFromRedux = useSelector(
    state => state.selectedCurrencyListReducer.selectedList,
  );
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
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
    ? data.filter(item => {
        const itemData = item.currencyName.toUpperCase();
        const textData = searchQuery.toUpperCase();
        return itemData.indexOf(textData) > -1;
      })
    : data; // on on text, u can return all data

  useEffect(() => {
    network_list_func();
  }, []);

  useEffect(() => {
    if (!isEmpty(currencyListFromRedux) || !isEmpty(walletList)) {
      setSelectedNetwork();
    }
  }, [netWorkName, walletList, currencyListFromRedux]);

  const fetchCopiedText = async () => {
    clearState();
    const text = await Clipboard.getString();
    setContractAddress(text);
    reterivecustomtokenApi(text);
  };

  const inputChanged = e => {
    setContractAddress(e);
    clearTimeout(timer);
    const newTimer = setTimeout(() => {
      if (!isEmpty(e)) {
        reterivecustomtokenApi(e);
      } else {
        clearState();
      }
    }, 2000);
    setTimer(newTimer);
  };

  const clearState = () => {
    setContractAddress('');
    setTokenName('');
    setTokenSymbol('');
    setDecimals('');
    setSearchQuery('');
  };

  //for getting token details by pasting contract address
  const reterivecustomtokenApi = async text => {
    const trxPrivKey = currencyListFromRedux?.filter((item, index) => {
      return item.tokenType == 'TRC20';
    });
    setLoader(true);
    let params = {
      contractAddress: text,
      tokenType: tokenType,
      privKey: trxPrivKey[0]?.privKey,
      currencyName: netWorkName,
      evmType: evmType,
    };
    const {status, tokenName, decimal, tokenSymbol, msg} = await getTokenInfo(
      params,
    );

    const {tokenId} = await getMarkCapId(text);
    setLoader(false);
    if (status) {
      console.log(tokenId, 'tokenId');
      setTokenName(tokenName);
      setDecimals(decimal);
      setTokenSymbol(tokenSymbol);
      setCapId(tokenId);
    } else {
      Toast.show(msg);
      setLoader(false);
    }
  };

  const importCustomToken = async () => {
    let walletArr = walletList[selectedWalletIndex];

    const filterParams = walletArr?.filter((item, index) => {
      return item.tokenType == tokenType;
    });

    let params = {
      _id: uuid.v4(),
      walletName: walletArr[0]?.walletName,
      walletType: walletArr[0]?.walletType,
      walletaddress: filterParams[0]?.walletaddress,
      privKey: filterParams[0]?.privKey,
      mnemonic: !isEmpty(walletArr[0]?.mnemonic) ? walletArr[0]?.mnemonic : '',
      path: !isEmpty(filterParams[0]?.path) ? filterParams[0]?.path : '',
      publicKey: !isEmpty(filterParams[0]?.publicKey)
        ? filterParams[0]?.publicKey
        : '',
      currencySymbol: tokenSymbol,
      currencyName: tokenName,
      tokenType: tokenType,
      evmType: !isEmpty(evmType) ? evmType : '',
      contractAddress: contractAddress,
      enabledStatus: true,
      isCustomToken: true,
      decimal: decimals,
      balance: 0,
      accurateBal: 0,
      fiatVal: 0,
      change: 0,
      imgUrl: '',
      capId: capId,
    };

    var findAlreadyExistContractAddress = walletArr.findIndex(
      obj => obj.contractAddress == contractAddress,
    );

    console.log(
      findAlreadyExistContractAddress,
      'findAlreadyExistContractAddress+++',
    );

    if (walletArr[findAlreadyExistContractAddress] == undefined) {
      //push into arr

      if (!isEmpty(capId)) {
        const {res} = await fetchBalanceAndOtherDetails(
          [params],
          defaultCurrencyRedux?.symbol,
        );
        walletArr.push(res[0]);
        console.log('called`1+++');
      } else {
        console.log('called`12+++');
        walletArr.push(params);
      }

      let newArrayofArrays = updateInnerArray(
        walletList,
        selectedWalletIndex,
        walletArr,
      );

      dispatch(addWallet(newArrayofArrays));
      Toast.show('Token Imported');
      props.navigation.navigate('WalletHome');
    } else if (
      walletArr[findAlreadyExistContractAddress].contractAddress ==
      contractAddress
    ) {
      Alert.alert('Alert', 'Token already exist!', [
        {text: 'OK', onPress: () => console.log('close')},
      ]);
    }
  };

  //for network list
  const network_list_func = async () => {
    const walletData = walletList[selectedWalletIndex];
    const {networkList} = await getTokenList();
    setWalletType(walletData[0].walletType);

    const matchingObjects = currencyListFromRedux?.filter(item1 =>
      networkList?.some(item2 => item1?.currencyName === item2?.currencyName),
    );

    setTokenType(
      !isEmpty(matchingObjects[0]?.tokenType)
        ? matchingObjects[0]?.tokenType
        : walletData[0]?.tokenType,
    );
    setNetWorkName(
      !isEmpty(matchingObjects[0]?.currencyName)
        ? matchingObjects[0]?.currencyName
        : walletData[0]?.currencyName,
    );
    setImgUrl(
      !isEmpty(matchingObjects[0]?.imgUrl)
        ? matchingObjects[0]?.imgUrl
        : walletData[0]?.imgUrl,
    );
    setEvmType(
      !isEmpty(matchingObjects[0]?.evmType)
        ? matchingObjects[0]?.evmType
        : walletData[0]?.evmType,
    );
  };

  const setSelectedNetwork = async () => {
    const {networkList} = await getTokenList();
    const walletData = walletList[selectedWalletIndex];

    if (
      !isEmpty(walletData[0]?.mnemonic) &&
      walletData[0]?.walletType != 'singlecoin'
    ) {
      setState({
        data: networkList,
        loading: false,
      });
    } else {
      const filterArr = networkList?.filter((item, index) => {
        return item?.tokenType == walletData[0]?.tokenType;
      });
      setState({
        data: filterArr,
        loading: false,
      });
      var arr = [];
      networkList?.map((item, index) => {
        if (netWorkName == item.currencyName) {
          arr.push(item);
        }
      });

      if (!isEmpty(arr[0])) {
        setTokenType(arr[0]?.tokenType);
        setNetWorkName(arr[0]?.currencyName);
        setImgUrl(arr[0]?.imgUrl);
        setEvmType(arr[0]?.evmType);
      }
    }
  };
  let image = tokenSymbol ? WalletConstants.apiURl + '/' + imgUrl : imgUrl;
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.background,
      }}>
      <AppHeader name={'Add Custom Token'} leftImage={'back'} />
      <AppLoader loading={isLoading} />
      <View>
        <TouchableOpacity
          style={{
            marginTop: 20,
            height: 45,
            width: '80%',
            borderRadius: 50,
            paddingHorizontal: 20,
            alignSelf: 'center',
            marginBottom: 5,
            borderRadius: 15,
            backgroundColor: theme.primary,
            justifyContent: 'center',
            flexDirection: 'row',
            alignItems: 'center',
          }}
          onPress={() => {
            if (
              currencyListFromRedux[0]?.mnemonic != '' &&
              walletType != 'SingleCoin'
            ) {
              refRBSheet.current.open();
            } else {
              console.log('imported by privatekey or single coin wallet');
            }
          }}>
          <View style={{flex: 0.4}}>
            <Text
              style={{
                fontSize: 12,
                color: Colors.WHITE,
                fontFamily: Fonts.Bold,
              }}>
              Network
            </Text>
          </View>
          <View style={{flex: 0.6}}>
            <View
              style={{
                alignSelf: 'flex-end',
                flexDirection: 'row',
                alignItems: 'center',
              }}>
              {CurrencyImages(
                imgUrl != '' ? image : '',
                tokenType,
                netWorkName,
              )}
              <Text
                style={{
                  fontSize: 12,
                  color: Colors.WHITE,
                  fontFamily: Fonts.Bold,
                  marginHorizontal: 5,
                }}>
                {!isEmpty(netWorkName) ? netWorkName : netWorkName}
              </Text>

              {currencyListFromRedux[0]?.mnemonic != '' &&
                walletType != 'SingleCoin' && (
                  <Icon
                    name="right"
                    type="antdesign"
                    color={Colors.WHITE}
                    size={18}
                  />
                )}
            </View>
          </View>
        </TouchableOpacity>

        <TouchableOpacity onPress={fetchCopiedText}>
          <Text
            style={{
              marginHorizontal: 25,
              fontFamily: Fonts.Bold,
              fontSize: 14,
              color: Colors.GREY,
              alignSelf: 'flex-end',
              marginTop: 5,
            }}>
            PASTE
          </Text>
        </TouchableOpacity>

        <AppInput
          backgroundColor={theme.cardBackground}
          fontColor={theme.text}
          fontSize={12}
          placeholderTextColor={Colors.GREY}
          placeholder={'Contract Address'}
          value={contractAddress}
          onChangeText={val => {
            inputChanged(val);
          }}
          borderColor={'transparent'}
          borderRadius={8}
          height={55}
          alignSelf={'center'}
        />
        <AppInput
          backgroundColor={theme.cardBackground}
          fontColor={theme.text}
          fontSize={12}
          placeholderTextColor={Colors.GREY}
          placeholder={'Name'}
          value={tokenName}
          onChangeText={tokenName => {
            setTokenName(tokenName);
          }}
          editable={false}
          borderColor={'transparent'}
          borderRadius={8}
          height={55}
          alignSelf={'center'}
        />
        <AppInput
          backgroundColor={theme.cardBackground}
          fontColor={theme.text}
          fontSize={12}
          placeholderTextColor={Colors.GREY}
          placeholder={'Symbol'}
          value={tokenSymbol}
          onChangeText={tokenSymbol => {
            setTokenSymbol(tokenSymbol);
          }}
          editable={false}
          borderColor={'transparent'}
          borderRadius={8}
          height={55}
          alignSelf={'center'}
        />
        <AppInput
          backgroundColor={theme.cardBackground}
          fontColor={theme.text}
          fontSize={12}
          placeholderTextColor={Colors.GREY}
          placeholder={'Decimals'}
          value={decimals.toString()}
          onChangeText={decimals => {
            setDecimals(decimals);
          }}
          maxLength={6}
          borderColor={'transparent'}
          editable={false}
          borderRadius={8}
          height={55}
          alignSelf={'center'}
        />

        {contractAddress == '' ||
        tokenName == '' ||
        tokenSymbol == '' ||
        decimals == '' ? (
          <AppButton
            disabled
            borderRadius={25}
            marginBottom={5}
            marginTop={10}
            alignSelf={'center'}
            elevation={5}
            fontSize={14}
            fontColor={theme.background}
            fontFamily={Fonts.Bold}
            value={'IMPORT'}
            width={'90%'}
          />
        ) : (
          <AppButton
            borderRadius={25}
            marginBottom={5}
            marginTop={10}
            alignSelf={'center'}
            elevation={5}
            fontSize={14}
            backgroundColor={theme.primary}
            fontColor={Colors.WHITE}
            fontFamily={Fonts.Bold}
            loading={isLoading}
            value={'IMPORT'}
            onPress={() => importCustomToken()}
            width={'90%'}
          />
        )}

        <View
          style={{
            marginHorizontal: 20,
            flexDirection: 'row',
            marginTop: 10,
            backgroundColor: theme.cardBackground,
            alignItems: 'center',
            padding: 5,
          }}>
          <View style={{flex: 0.1}}>
            <Image
              source={Images.Alert}
              style={{marginTop: 5, width: 30, height: 30}}
            />
          </View>
          <Text
            style={{
              flex: 0.9,
              fontFamily: Fonts.Medium,
              fontSize: 12,
              color: Colors.GREY,
              marginHorizontal: 5,
            }}>
            Anyone can create a token, including fake Versions of existing
            tokens. Learn about scam and security risks.
          </Text>
        </View>
      </View>

      <RBSheet
        ref={refRBSheet}
        closeOnDragDown={true}
        closeOnPressMask={true}
        animationType="fade"
        customStyles={{
          container: {
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            height: 'auto',
            backgroundColor: theme.background,
          },
          wrapper: {
            backgroundColor: 'rgba(0,0,0,0.5)',
          },
          draggableIcon: {
            backgroundColor: Colors.GREY,
          },
        }}>
        <View>
          <Text
            style={{
              marginHorizontal: 20,
              fontFamily: Fonts.semiBold,
              color: Colors.GREY,
            }}>
            Select Network
          </Text>
          <View style={{marginTop: 10, marginHorizontal: 20}}>
            <Search onChangeText={onChangeSearch} value={searchQuery} />
          </View>

          <View style={{marginBottom: 100}}>
            <FlatList
              data={filterdData}
              renderItem={({item, index}) => (
                <View>
                  <TouchableOpacity
                    onPress={() => {
                      clearState();
                      setTokenType(item.tokenType);
                      setNetWorkName(item.currencyName);
                      setImgUrl(item.imgUrl);
                      setEvmType(item.evmType);
                      refRBSheet.current.close();
                    }}>
                    <View
                      style={{
                        backgroundColor: theme.cardBackground,
                        borderRadius: 5,
                        marginBottom: 10,
                        flexDirection: 'row',
                        alignItems: 'center',
                        paddingHorizontal: 10,
                        paddingVertical: 8,
                        marginHorizontal: 20,
                        marginTop: 10,
                      }}>
                      <View style={{flex: 0.15}}>
                        {CurrencyImages(item?.imgUrl, item?.tokenType)}
                      </View>
                      <View style={{flex: 0.85}}>
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}>
                          <Text
                            style={{
                              fontFamily: Fonts.semiBold,
                              color: theme.text,
                              fontSize: 14,
                            }}>
                            {item.currencyName}
                          </Text>

                          {item.currencyName == netWorkName && (
                            <RadioButton
                              value="first"
                              status={'checked'}
                              uncheckedColor={Colors.GREY}
                              color={Colors.GREY}
                            />
                          )}
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                </View>
              )}
              keyExtractor={(item, index) => index}
            />
          </View>
        </View>
      </RBSheet>
    </SafeAreaView>
  );
};

export default AddCustomToken;
