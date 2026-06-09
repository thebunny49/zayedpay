import React, {useContext, useState, useRef, useEffect} from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  Alert,
  Modal,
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
import {saveCustomNetwork} from '../../../../BlockChainActions/NetworkStore';
import {buildCustomNetworkEvmType} from '../../../../config/Wallet/networkResolver';
import {getCapIdForSymbol} from '../../../../config/Wallet/CoinMarketCapIds';

/** Network row icon — use chain symbol, not token capId from contract lookup. */
const getNetworkIconSymbol = (selectedNet, evmType, tokenType) => {
  if (selectedNet?.currencySymbol) {
    return selectedNet.currencySymbol;
  }
  if (evmType === 'BNB') {
    return 'BNB';
  }
  if (evmType === 'ETH') {
    return 'ETH';
  }
  if (tokenType === 'TRC20') {
    return 'TRX';
  }
  return '';
};

const AddCustomToken = props => {
  //theme config
  const theme = useContext(themeContext);
  const inputFieldBackground =
    theme.theme === 'dark'
      ? Colors.INPUT_SURFACE_DARK
      : Colors.INPUT_SURFACE_LIGHT;
  const inputFieldBorder =
    theme.theme === 'dark'
      ? Colors.INPUT_BORDER_DARK
      : Colors.INPUT_BORDER_LIGHT;
  const inputPlaceholderColor =
    theme.theme === 'dark' ? '#7F8A9E' : Colors.TextGrey;
  const premiumInputStyle = {
    paddingLeft: 16,
    paddingRight: 16,
    borderWidth: 1,
    marginVertical: 8,
  };
  const refRBSheet = useRef();
  const dispatch = useDispatch();
  const [contractAddress, setContractAddress] = useState('');
  const [tokenName, setTokenName] = useState('');
  const [tokenSymbol, setTokenSymbol] = useState('');
  const [imgUrl, setImgUrl] = useState('');
  const [decimals, setDecimals] = useState('');
  const [isLoading, setLoader] = useState('');
  const [walletType, setWalletType] = useState('');
  const [tokenType, setTokenType] = useState('');
  const [evmType, setEvmType] = useState('');
  const [netWorkName, setNetWorkName] = useState('');
  const [capId, setCapId] = useState('');
  const [allowManualTokenInput, setAllowManualTokenInput] = useState(false);
  const [showNetworkModal, setShowNetworkModal] = useState(false);
  const [customNetworkName, setCustomNetworkName] = useState('');
  const [customNetworkSymbol, setCustomNetworkSymbol] = useState('');
  const [customNetworkRpc, setCustomNetworkRpc] = useState('');
  const [customNetworkExplorer, setCustomNetworkExplorer] = useState('');
  const [customNetworkChainId, setCustomNetworkChainId] = useState('');
  const [customNetworkCurApi, setCustomNetworkCurApi] = useState('');
  const [customNetworkTokenApi, setCustomNetworkTokenApi] = useState('');
  const [customNetworkType, setCustomNetworkType] = useState('ERC20');

  // Refs: debounced fetch must use latest network (avoid stale tokenType/evmType after switching chain).
  const tokenTypeRef = useRef(tokenType);
  const netWorkNameRef = useRef(netWorkName);
  const evmTypeRef = useRef(evmType);
  const selectedNetworkRef = useRef(null);
  const fetchDebounceRef = useRef(null);
  tokenTypeRef.current = tokenType;
  netWorkNameRef.current = netWorkName;
  evmTypeRef.current = evmType;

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
    return () => {
      if (fetchDebounceRef.current) {
        clearTimeout(fetchDebounceRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isEmpty(currencyListFromRedux) || !isEmpty(walletList)) {
      setSelectedNetwork();
    }
  }, [netWorkName, walletList, currencyListFromRedux]);

  const fetchCopiedText = async () => {
    if (fetchDebounceRef.current) {
      clearTimeout(fetchDebounceRef.current);
      fetchDebounceRef.current = null;
    }
    clearState();
    const text = (await Clipboard.getString()).trim();
    setContractAddress(text);
    if (!isEmpty(text)) {
      reterivecustomtokenApi(text);
    }
  };

  const inputChanged = e => {
    const raw = typeof e === 'string' ? e : '';
    setContractAddress(raw);
    if (fetchDebounceRef.current) {
      clearTimeout(fetchDebounceRef.current);
    }
    fetchDebounceRef.current = setTimeout(() => {
      fetchDebounceRef.current = null;
      const trimmed = raw.trim();
      if (!isEmpty(trimmed)) {
        reterivecustomtokenApi(trimmed);
      } else {
        clearState();
      }
    }, 2000);
  };

  const clearState = () => {
    setContractAddress('');
    setTokenName('');
    setTokenSymbol('');
    setDecimals('');
    setCapId('');
    setSearchQuery('');
    setAllowManualTokenInput(false);
  };

  //for getting token details by pasting contract address
  const reterivecustomtokenApi = async text => {
    const trimmed = (text || '').trim();
    if (isEmpty(trimmed)) {
      return;
    }
    const trxPrivKey = currencyListFromRedux?.filter((item, index) => {
      return item.tokenType == 'TRC20';
    });
    setLoader(true);
    let params = {
      contractAddress: trimmed,
      tokenType: tokenTypeRef.current,
      privKey: trxPrivKey[0]?.privKey,
      currencyName: netWorkNameRef.current,
      evmType: evmTypeRef.current,
    };
    const {status, tokenName, decimal, tokenSymbol, msg} = await getTokenInfo(
      params,
    );

    const {tokenId} = await getMarkCapId(trimmed);
    setLoader(false);
    if (status) {
      console.log(tokenId, 'tokenId');
      setTokenName(tokenName);
      setDecimals(decimal);
      setTokenSymbol(tokenSymbol);
      setCapId(tokenId);
      setAllowManualTokenInput(false);
    } else {
      setTokenName('');
      setTokenSymbol('');
      setDecimals('');
      setAllowManualTokenInput(true);
      Toast.show(msg || 'Auto-fetch failed. Enter token details manually.');
      setLoader(false);
    }
  };

  const importCustomToken = async () => {
    let walletArr = walletList[selectedWalletIndex];
    const normalizedContractAddress = String(contractAddress || '')
      .trim()
      .toLowerCase();

    const filterParams = walletArr?.filter((item, index) => {
      return item.tokenType == tokenType;
    });
    const walletAccountForNetwork = filterParams?.[0];

    const selectedNet = selectedNetworkRef.current || {};
    const isNativeOnNetwork = isEmpty(contractAddress);
    const networkLabel = netWorkName || selectedNet?.currencyName || '';
    const isTestnet =
      selectedNet?.isTestnet === true || selectedNet?.isCustomNetwork === true;
    const selectedChainId = selectedNet?.chainId;
    const resolvedEvmType = !isEmpty(evmType) ? evmType : '';

    if (
      isEmpty(walletAccountForNetwork?.walletaddress) ||
      isEmpty(walletAccountForNetwork?.privKey)
    ) {
      Toast.show(
        'This wallet does not have an address for selected network. Please switch network or wallet.',
      );
      return;
    }

    let params = {
      _id: uuid.v4(),
      walletName: walletArr[0]?.walletName,
      walletType: walletArr[0]?.walletType,
      walletaddress: walletAccountForNetwork?.walletaddress,
      privKey: walletAccountForNetwork?.privKey,
      mnemonic: !isEmpty(walletArr[0]?.mnemonic) ? walletArr[0]?.mnemonic : '',
      path: !isEmpty(walletAccountForNetwork?.path)
        ? walletAccountForNetwork?.path
        : '',
      publicKey: !isEmpty(walletAccountForNetwork?.publicKey)
        ? walletAccountForNetwork?.publicKey
        : '',
      currencySymbol: tokenSymbol,
      currencyName: isNativeOnNetwork ? networkLabel : tokenName,
      networkName: networkLabel,
      networkCurrencyName: networkLabel,
      tokenType: tokenType,
      evmType: resolvedEvmType,
      chainId: selectedChainId,
      isTestnet,
      contractAddress: normalizedContractAddress,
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

    var findAlreadyExistContractAddress = walletArr.findIndex(obj => {
      const existingContract = String(obj?.contractAddress || '')
        .trim()
        .toLowerCase();
      const existingChainId = obj?.chainId;
      const existingEvmType = String(obj?.evmType || '');
      return (
        existingContract === normalizedContractAddress &&
        String(existingChainId || '') === String(selectedChainId || '') &&
        existingEvmType === resolvedEvmType
      );
    });

    console.log(
      findAlreadyExistContractAddress,
      'findAlreadyExistContractAddress+++',
    );

    if (walletArr[findAlreadyExistContractAddress] == undefined) {
      //push into arr
      let nextTokenRow = params;

      if (!isEmpty(capId)) {
        try {
          const {res} = await fetchBalanceAndOtherDetails(
            [params],
            defaultCurrencyRedux?.symbol,
          );
          if (!isEmpty(res?.[0])) {
            nextTokenRow = res[0];
          }
        } catch (e) {
          // If balance/price fetch fails, still import token locally.
          console.log('importCustomToken balance fetch failed', e);
        }
      } else {
        console.log('called`12+++');
      }
      walletArr.push(nextTokenRow);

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
      normalizedContractAddress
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
    const matchedNetwork = networkList?.find(
      n => n?.currencyName === matchingObjects[0]?.currencyName,
    );
    selectedNetworkRef.current =
      matchedNetwork || matchingObjects[0] || walletData[0] || null;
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
        selectedNetworkRef.current = arr[0];
        setTokenType(arr[0]?.tokenType);
        setNetWorkName(arr[0]?.currencyName);
        setImgUrl(arr[0]?.imgUrl);
        setEvmType(arr[0]?.evmType);
      }
    }
  };

  const resetCustomNetworkForm = () => {
    setCustomNetworkName('');
    setCustomNetworkSymbol('');
    setCustomNetworkRpc('');
    setCustomNetworkExplorer('');
    setCustomNetworkChainId('');
    setCustomNetworkCurApi('');
    setCustomNetworkTokenApi('');
    setCustomNetworkType('ERC20');
  };

  const handleAddCustomNetwork = async () => {
    const name = customNetworkName?.trim();
    const symbol = customNetworkSymbol?.trim()?.toUpperCase();
    const rpcUrl = customNetworkRpc?.trim();
    const explorerURL = customNetworkExplorer?.trim();
    const chainId = parseInt(customNetworkChainId?.trim(), 10);
    const curApiUrl = customNetworkCurApi?.trim();
    const tokenApiUrl = customNetworkTokenApi?.trim();

    if (
      isEmpty(name) ||
      isEmpty(symbol) ||
      isEmpty(rpcUrl) ||
      !Number.isFinite(chainId) ||
      chainId <= 0
    ) {
      Toast.show(
        'Please fill network name, symbol, chain ID, and RPC URL',
      );
      return;
    }

    const evmType = buildCustomNetworkEvmType(chainId);
    const {status, msg, network} = await saveCustomNetwork({
      currencyName: name,
      currencySymbol: symbol,
      tokenType: customNetworkType,
      evmType,
      chainId,
      imgUrl: '',
      rpcUrl,
      explorerURL,
      curApiUrl,
      tokenApiUrl,
      isTestnet: true,
    });
    if (!status) {
      Toast.show(msg || 'Unable to add custom network');
      return;
    }
    selectedNetworkRef.current = network;
    await setSelectedNetwork();
    setTokenType(customNetworkType);
    setNetWorkName(name);
    setImgUrl('');
    setEvmType(evmType);
    setShowNetworkModal(false);
    resetCustomNetworkForm();
    Toast.show('Testnet added. Import tokens on this network next.');
  };

  const selectedNet = selectedNetworkRef.current || {};
  const networkIconSymbol = getNetworkIconSymbol(
    selectedNet,
    evmType,
    tokenType,
  );
  const networkCapId = getCapIdForSymbol(networkIconSymbol);

  return (
    <View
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
                imgUrl || selectedNet.imgUrl || '',
                tokenType,
                networkIconSymbol,
                networkCapId,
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
          style={premiumInputStyle}
          backgroundColor={inputFieldBackground}
          fontColor={theme.text}
          fontSize={12}
          placeholderTextColor={inputPlaceholderColor}
          placeholder={'Contract Address'}
          value={contractAddress}
          onChangeText={val => {
            inputChanged(val);
          }}
          borderColor={inputFieldBorder}
          borderRadius={12}
          height={55}
          alignSelf={'center'}
        />
        <AppInput
          style={premiumInputStyle}
          backgroundColor={inputFieldBackground}
          fontColor={theme.text}
          fontSize={12}
          placeholderTextColor={inputPlaceholderColor}
          placeholder={'Name'}
          value={tokenName}
          onChangeText={tokenName => {
            setTokenName(tokenName);
          }}
          editable={allowManualTokenInput}
          borderColor={inputFieldBorder}
          borderRadius={12}
          height={55}
          alignSelf={'center'}
        />
        <AppInput
          style={premiumInputStyle}
          backgroundColor={inputFieldBackground}
          fontColor={theme.text}
          fontSize={12}
          placeholderTextColor={inputPlaceholderColor}
          placeholder={'Symbol'}
          value={tokenSymbol}
          onChangeText={tokenSymbol => {
            setTokenSymbol(tokenSymbol);
          }}
          editable={allowManualTokenInput}
          borderColor={inputFieldBorder}
          borderRadius={12}
          height={55}
          alignSelf={'center'}
        />
        <AppInput
          style={premiumInputStyle}
          backgroundColor={inputFieldBackground}
          fontColor={theme.text}
          fontSize={12}
          placeholderTextColor={inputPlaceholderColor}
          placeholder={'Decimals'}
          value={decimals.toString()}
          onChangeText={decimals => {
            setDecimals(decimals);
          }}
          maxLength={6}
          borderColor={inputFieldBorder}
          editable={allowManualTokenInput}
          borderRadius={12}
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
          <View
            style={{
              marginHorizontal: 20,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
            <Text
              style={{
                fontFamily: Fonts.semiBold,
                color: Colors.GREY,
              }}>
              Select Network
            </Text>
            <TouchableOpacity
              onPress={() => {
                refRBSheet.current.close();
                setShowNetworkModal(true);
              }}>
              <Text
                style={{
                  fontFamily: Fonts.semiBold,
                  color: Colors.PRIMARY,
                  fontSize: 12,
                }}>
                + Add Custom Network
              </Text>
            </TouchableOpacity>
          </View>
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
                      if (fetchDebounceRef.current) {
                        clearTimeout(fetchDebounceRef.current);
                        fetchDebounceRef.current = null;
                      }
                      clearState();
                      selectedNetworkRef.current = item;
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
                        {CurrencyImages(
                          item?.imgUrl,
                          item?.tokenType,
                          item?.currencySymbol,
                          item?.capId,
                        )}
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

      <Modal
        transparent
        visible={showNetworkModal}
        animationType="fade"
        onRequestClose={() => setShowNetworkModal(false)}>
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.45)',
            justifyContent: 'center',
            paddingHorizontal: 16,
          }}>
          <View
            style={{
              borderRadius: 16,
              backgroundColor: theme.background,
              paddingHorizontal: 14,
              paddingVertical: 16,
            }}>
            <Text
              style={{
                fontFamily: Fonts.semiBold,
                color: theme.text,
                fontSize: 16,
                marginBottom: 8,
              }}>
              Add testnet / custom network
            </Text>
            <Text
              style={{
                fontFamily: Fonts.Medium,
                color: Colors.GREY,
                fontSize: 12,
                marginBottom: 10,
              }}>
              Mainnet coins use built-in settings. Enter RPC, chain ID, and
              explorer details for testnets (e.g. Sepolia).
            </Text>

            <AppInput
              style={premiumInputStyle}
              backgroundColor={inputFieldBackground}
              placeholderTextColor={inputPlaceholderColor}
              placeholder={'Network Name (e.g. Polygon)'}
              value={customNetworkName}
              onChangeText={setCustomNetworkName}
              borderColor={inputFieldBorder}
              borderRadius={12}
              height={50}
              width={'100%'}
              alignSelf={'center'}
            />
            <AppInput
              style={premiumInputStyle}
              backgroundColor={inputFieldBackground}
              placeholderTextColor={inputPlaceholderColor}
              placeholder={'Symbol (e.g. MATIC)'}
              value={customNetworkSymbol}
              onChangeText={setCustomNetworkSymbol}
              borderColor={inputFieldBorder}
              borderRadius={12}
              height={50}
              width={'100%'}
              alignSelf={'center'}
            />
            <AppInput
              style={premiumInputStyle}
              backgroundColor={inputFieldBackground}
              placeholderTextColor={inputPlaceholderColor}
              placeholder={'RPC URL'}
              value={customNetworkRpc}
              onChangeText={setCustomNetworkRpc}
              borderColor={inputFieldBorder}
              borderRadius={12}
              height={50}
              width={'100%'}
              alignSelf={'center'}
            />
            <AppInput
              style={premiumInputStyle}
              backgroundColor={inputFieldBackground}
              placeholderTextColor={inputPlaceholderColor}
              placeholder={'Chain ID (e.g. 11155111 for Sepolia)'}
              value={customNetworkChainId}
              onChangeText={setCustomNetworkChainId}
              keyboardType="numeric"
              borderColor={inputFieldBorder}
              borderRadius={12}
              height={50}
              width={'100%'}
              alignSelf={'center'}
            />
            <AppInput
              style={premiumInputStyle}
              backgroundColor={inputFieldBackground}
              placeholderTextColor={inputPlaceholderColor}
              placeholder={'Explorer tx URL (optional)'}
              value={customNetworkExplorer}
              onChangeText={setCustomNetworkExplorer}
              borderColor={inputFieldBorder}
              borderRadius={12}
              height={50}
              width={'100%'}
              alignSelf={'center'}
            />
            <AppInput
              style={premiumInputStyle}
              backgroundColor={inputFieldBackground}
              placeholderTextColor={inputPlaceholderColor}
              placeholder={'History API — native txs (optional)'}
              value={customNetworkCurApi}
              onChangeText={setCustomNetworkCurApi}
              borderColor={inputFieldBorder}
              borderRadius={12}
              height={50}
              width={'100%'}
              alignSelf={'center'}
            />
            <AppInput
              style={premiumInputStyle}
              backgroundColor={inputFieldBackground}
              placeholderTextColor={inputPlaceholderColor}
              placeholder={'History API — token txs (optional)'}
              value={customNetworkTokenApi}
              onChangeText={setCustomNetworkTokenApi}
              borderColor={inputFieldBorder}
              borderRadius={12}
              height={50}
              width={'100%'}
              alignSelf={'center'}
            />

            <View
              style={{
                flexDirection: 'row',
                marginTop: 4,
                marginBottom: 8,
              }}>
              <TouchableOpacity
                onPress={() => setCustomNetworkType('ERC20')}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 8,
                  marginRight: 8,
                  backgroundColor:
                    customNetworkType === 'ERC20'
                      ? Colors.PRIMARY
                      : theme.cardBackground,
                }}>
                <Text
                  style={{
                    color:
                      customNetworkType === 'ERC20' ? Colors.WHITE : theme.text,
                    fontFamily: Fonts.semiBold,
                    fontSize: 12,
                  }}>
                  EVM (ERC20 style)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setCustomNetworkType('BEP20')}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 8,
                  backgroundColor:
                    customNetworkType === 'BEP20'
                      ? Colors.PRIMARY
                      : theme.cardBackground,
                }}>
                <Text
                  style={{
                    color:
                      customNetworkType === 'BEP20' ? Colors.WHITE : theme.text,
                    fontFamily: Fonts.semiBold,
                    fontSize: 12,
                  }}>
                  EVM (BEP20 style)
                </Text>
              </TouchableOpacity>
            </View>

            <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
              <AppButton
                value={'Cancel'}
                width={'48%'}
                height={44}
                borderRadius={10}
                backgroundColor={theme.cardBackground}
                fontColor={theme.text}
                fontFamily={Fonts.semiBold}
                onPress={() => {
                  setShowNetworkModal(false);
                  resetCustomNetworkForm();
                }}
              />
              <AppButton
                value={'Save'}
                width={'48%'}
                height={44}
                borderRadius={10}
                backgroundColor={Colors.PRIMARY}
                fontColor={Colors.WHITE}
                fontFamily={Fonts.semiBold}
                onPress={handleAddCustomNetwork}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default AddCustomToken;
