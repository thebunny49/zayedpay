import {
  useEffect,
  useState,
  useRef,
  useContext,
  useCallback,
  useMemo,
} from 'react';
import {
  View,
  Modal as ModalReact,
  Platform,
  Dimensions,
  StyleSheet,
  Image,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  StatusBar,
  Alert,
  BackHandler,
  Share,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {WebView} from 'react-native-webview';
import Modal from 'react-native-modal';
import {useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import {Searchbar} from 'react-native-paper';
import RNFS from 'react-native-fs';
import {useFocusEffect} from '@react-navigation/native';
import _ from 'lodash';

import Toast from 'react-native-simple-toast';
//models
import MessageModal from '../Components/DappModals/MessageModal';
import ContractModal from '../Components/DappModals/contract';
import TransactionModal from '../Components/DappModals/transaction';
//helper
import common from '../Components/common';
import {sleep} from '../../../Global/Helper/Sleep';

import {useDispatch} from 'react-redux';

import DappHeader from '../Components/DappHeader';
import {Images} from '../../../assets/Images/Images';
import {Fonts} from '../../../assets/Fonts/Fonts';
import themeContext from '../../../Global/Theme/themeContext';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import AppButton from '../../../Global/Components/AppButton';

import {Colors} from '../../../Global/Theme/Colors';
import isEmpty from '../../../Global/Helper/isEmpty';
import {addScanDetails} from '../../../Redux/Actions/scanDetailsAction';
import {useTranslation} from 'react-i18next';
import {
  DAPP_RPC_URLS,
  isAllowedDappNavigationUrl,
  shouldBlockDappNavigation,
} from '../../../config/Wallet/dappRpcConfig';
import {isEvmMainnetWalletRow} from '../../../config/Wallet/evmMainnetChains';
import {coinMarketCapIconUrl} from '../../../assets/Images/CurrencyImages';
import {loadDappScripts} from '../../../Global/Helper/loadDappScripts';
import {buildZayedPayProviderScript} from '../../../Global/Helper/buildDappProviderScript';

const FONT_BOLD = Fonts?.Bold || 'NHGTPro-Bold';

const getWeb3BrowserStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme?.background,
    },
    headerStyle: {
      height: 55,
      backgroundColor: Colors.PRIMARY,
    },
    largeFont: {
      color: Colors.WHITE,
      fontFamily: FONT_BOLD,
      fontSize: 12,
      flex: 1,
      textAlign: 'center',
    },
    leftImgView: {
      flexDirection: 'row',
      marginHorizontal: 20,
      justifyContent: 'space-between',
    },
    rightImgView: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    activityIndicatorStyle: {
      flex: 1,
      position: 'absolute',
      marginLeft: 'auto',
      marginRight: 'auto',
      marginTop: 'auto',
      marginBottom: 'auto',
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      justifyContent: 'center',
    },
    connectBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: Colors.GREY,
    },
    connectBannerText: {
      flex: 1,
      fontSize: 11,
      fontFamily: FONT_BOLD,
      marginRight: 8,
    },
  });

const Web3Browser = props => {
  const navigation = useNavigation();
  const {t} = useTranslation();

  //theme config
  const theme = useContext(themeContext);
  const style = getWeb3BrowserStyles(theme);
  const dispatch = useDispatch();

  const [web3JsContent, setWeb3JsContent] = useState(
    props?.route?.params?.web3JsContent || '',
  );
  const [ethersJsContent, setEtherJsContent] = useState(
    props?.route?.params?.ethersJsContent || '',
  );
  const [scriptsLoading, setScriptsLoading] = useState(false);

  const [canGoBack, setCanGoBack] = useState(false);
  const [disabled, pressButton] = useState(false);
  const [walletDetails, setWalletDetails] = useState([]);
  const [connectWalletUrl, setConnectWalletUrl] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isContentLoader, setContentLoader] = useState(false);

  const hideMenu = () => setVisible(false);

  const showMenu = () => setVisible(true);

  const backFunc = () => {
    pressButton(true);
    setTimeout(() => {
      pressButton(false);
    }, 1500);
    navigation.goBack();
  };

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (canGoBack == true) {
          webview.current.goBack();
          setConnectWalletUrl(false);
          return true;
        } else {
          return true;
        }
      };
      // Add Event Listener for hardwareBackPress
      BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => {
        // Once the Screen gets blur Remove Event Listener
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, [canGoBack]),
  );

  const dappStatusFromRedux = useSelector(
    state => state.DappWebReducer.dappWeb,
  );
  const dappPayload = Array.isArray(dappStatusFromRedux)
    ? null
    : dappStatusFromRedux;
  const dappItem = dappPayload?.item;

  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const selectedWallet = useSelector(
    state => state.selectedCurrencyListReducer.selectedList,
  );

  const walletDetailsRedux = useSelector(
    state => state.walletReducer.walletList,
  );

  const url = dappItem?.url;
  const [myUrl, setUrl] = useState();
  const [ImageLabel, setImageLabel] = useState('');

  const [isModalVisible, setModalVisible] = useState(false);

  const openModel = async () => {
    hideMenu();
    await sleep(1000);
    setModalVisible(true);
  };
  const closeModel = () => {
    setModalVisible(false);
  };

  useEffect(() => {
    let cancelled = false;
    const ensureScripts = async () => {
      if (!isEmpty(web3JsContent) && !isEmpty(ethersJsContent)) {
        return;
      }
      try {
        setScriptsLoading(true);
        const loaded = await loadDappScripts();
        if (!cancelled) {
          setWeb3JsContent(loaded.web3JsContent);
          setEtherJsContent(loaded.ethersJsContent);
        }
      } catch (e) {
        console.log('loadDappScripts error', e);
      } finally {
        if (!cancelled) {
          setScriptsLoading(false);
        }
      }
    };
    ensureScripts();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isEmpty(walletDetailsRedux) && selectedWalletIndex != undefined)
      getWalletData();
  }, [walletDetailsRedux, selectedWalletIndex]);

  useEffect(() => {
    const walletList = Array.isArray(selectedWallet) ? selectedWallet : [];
    const evmTokens = walletList.filter(isEvmMainnetWalletRow);
    const firstEvm = evmTokens[0];
    const firstSym = firstEvm?.currencySymbol || 'ETH';
    setImageLabel(firstSym);
    global.type =
      firstSym === 'BNB' ? 'BSC' : firstSym === 'MATIC' ? 'POLYGON' : 'ETH';
    global.mode = 'Live';

    const network = [];
    ['ETH', 'BNB', 'MATIC'].forEach(sym => {
      const row = walletDetails?.find(
        val => val && val.currencySymbol === sym && val.enabledStatus !== false,
      );
      if (row) {
        network.push(row);
      }
    });

    setState({data: network, loading: false});
  }, [walletDetails, selectedWallet]);

  useEffect(() => {
    if (isEmpty(url)) {
      return;
    }
    const urlPattern =
      /([a-zA-Z0-9]+:\/\/)?([a-zA-Z0-9_]+:[a-zA-Z0-9_]+@)?([a-zA-Z0-9.-]+\.[A-Za-z]{2,})(:[0-9]+)?(\/.*)?/;
    if (urlPattern.test(url)) {
      const uri = url.replace(/(^\w+:|^)\/\//, '');
      setUrl(uri.startsWith('http') ? uri : `https://${uri}`);
    } else {
      setUrl(`https://www.google.com/search?q=${encodeURIComponent(url)}`);
    }
  }, [url]);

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
        //console.log("itemitemitem", item.currency.currencyName);
        const itemData = item.currencySymbol.toUpperCase();
        // console.log(itemData);
        const textData = searchQuery.toUpperCase();
        return itemData.indexOf(textData) > -1;
      })
    : data; // on on text, u can return all data

  const setImage = imageName => {
    if (imageName == 'ETH') {
      return (
        <Image
          style={{
            width: 35,
            height: 35,
            marginHorizontal: Platform.OS == 'ios' ? 8 : 0,
          }}
          source={Images.ethLogo}
        />
      );
    } else if (imageName == 'BNB') {
      return (
        <Image
          style={{
            width: 35,
            height: 35,
            marginHorizontal: Platform.OS == 'ios' ? 8 : 0,
          }}
          source={Images.bscLogo}
        />
      );
    } else if (imageName == 'MATIC') {
      return (
        <Image
          style={{
            width: 35,
            height: 35,
            marginHorizontal: Platform.OS == 'ios' ? 8 : 0,
          }}
          source={{uri: coinMarketCapIconUrl(3890)}}
        />
      );
    } else if (imageName == 'TRX') {
      return (
        <Image
          style={{
            width: 35,
            height: 35,
            marginHorizontal: Platform.OS == 'ios' ? 8 : 0,
          }}
          source={Images.trxLogo}
        />
      );
    }
  };

  const renderImage = image1 => {
    return image1 ? setImage(image1) : <View />;
  };

  const showImage = item => {
    if (item.currencySymbol.toLowerCase() == 'ETH'.toLowerCase()) {
      return (
        <Image
          style={{
            width: 35,
            height: 35,
          }}
          source={Images.ethLogo}
        />
      );
    } else if (item.currencySymbol.toLowerCase() == 'BNB'.toLowerCase()) {
      return (
        <Image
          style={{
            width: 35,
            height: 35,
          }}
          source={Images.bscLogo}
        />
      );
    } else if (item.currencySymbol.toLowerCase() == 'MATIC'.toLowerCase()) {
      return (
        <Image
          style={{
            width: 35,
            height: 35,
          }}
          source={{uri: coinMarketCapIconUrl(3890)}}
        />
      );
    } else if (item.currencySymbol.toLowerCase() == 'TRX'.toLowerCase()) {
      return (
        <Image
          style={{
            width: 35,
            height: 35,
          }}
          source={Images.trxLogo}
        />
      );
    }
  };
  //

  const MODAL_WIDTH = Dimensions.get('window').width * 0.87;
  const webview = useRef();
  const lastGoodUrlRef = useRef('');
  const ethRpc = DAPP_RPC_URLS.ETH;
  const bscRpc = DAPP_RPC_URLS.BNB;
  const maticRpc = DAPP_RPC_URLS.MATIC;
  const Web3 = useMemo(() => {
    try {
      const web3Module = require('web3');
      return web3Module?.default || web3Module;
    } catch (err) {
      console.log('web3 module load error', err);
      return null;
    }
  }, []);
  const rpcUrl =
    global.type == 'BSC'
      ? bscRpc
      : global.type == 'POLYGON'
      ? maticRpc
      : ethRpc;
  const web3 = useMemo(() => (Web3 ? new Web3(rpcUrl) : null), [Web3, rpcUrl]);

  //for open approve modal
  const [modalView, setModalView] = useState(null);
  const [approveModalVisible, setApproveModalVisible] = useState(false);
  const [pendingConnectPayload, setPendingConnectPayload] = useState(null);
  const [dappWalletConnected, setDappWalletConnected] = useState(true);

  const getEvmWalletList = () => {
    const fromState = Array.isArray(walletDetails) ? walletDetails : [];
    const fromRedux = walletDetailsRedux?.[selectedWalletIndex];
    const fromReduxList = Array.isArray(fromRedux) ? fromRedux : [];
    const list = fromState.length > 0 ? fromState : fromReduxList;
    return list.filter(isEvmMainnetWalletRow);
  };

  const getWalletAddress = wallet => {
    const addr =
      wallet?.walletaddress ||
      wallet?.walletAddress ||
      wallet?.address ||
      wallet?.publicKey ||
      '';
    return typeof addr === 'string' ? addr.trim() : '';
  };

  const toChainIdHex = netId =>
    netId === 56 ? '0x38' : netId === 1 ? '0x1' : `0x${Number(netId).toString(16)}`;

  const isBscDapp = ImageLabel === 'BNB' || global.type === 'BSC';
  const isPolygonDapp = ImageLabel === 'MATIC' || global.type === 'POLYGON';

  const getActiveNetworkWallet = () => {
    const symbol = isBscDapp ? 'BNB' : isPolygonDapp ? 'MATIC' : 'ETH';
    const evmList = getEvmWalletList();
    const fromNetworkState = Array.isArray(state?.data) ? state.data : [];
    let pool = evmList.length > 0 ? evmList : fromNetworkState;
    if (pool.length === 0 && Array.isArray(walletDetailsRedux?.[selectedWalletIndex])) {
      pool = walletDetailsRedux[selectedWalletIndex].filter(isEvmMainnetWalletRow);
    }

    return (
      pool.find(w => w?.currencySymbol === symbol) ||
      pool.find(w => getWalletAddress(w)) ||
      pool[0] ||
      {}
    );
  };

  const activeWallet = getActiveNetworkWallet();
  const address = getWalletAddress(activeWallet);
  const networkId = isBscDapp ? 56 : isPolygonDapp ? 137 : 1;
  const activeRpc = isBscDapp ? bscRpc : isPolygonDapp ? maticRpc : ethRpc;
  const privateKey = activeWallet?.privKey || '';

  const dapp = {
    title: dappItem?.title,
    name: {en: dappItem?.title || ''},
  };

  const getJsCode = (walletAddress, networkId, rpc) => {
    const chainIdHex = toChainIdHex(networkId);
    const providerScript = buildZayedPayProviderScript({
      address: walletAddress,
      chainIdHex,
      networkId,
      walletName: 'ZayedPay Wallet',
    });

    return `
      ${providerScript}
      ${ethersJsContent}
      ${web3JsContent}
      (function() {
        if (window.__zayedpayBridgeReady) {
          return;
        }
        window.__zayedpayBridgeReady = true;

        var web33 = null;
        var resolver = {};
        var rejecter = {};

        ${
          Platform.OS === 'ios' ? 'window' : 'document'
        }.addEventListener('message', function(data) {
          try {
            var passData = data.data ? JSON.parse(data.data) : data.data;
            var id = passData.id;
            var result = passData.result;
            if (passData.error && rejecter[id]) {
              rejecter[id](new Error(passData.message || 'Request failed'));
            } else if (resolver[id]) {
              resolver[id](result);
            }
          } catch (err) {
            console.log('bridge message err', err);
          }
        });

        function postToRn(payload) {
          return new Promise(function(resolve, reject) {
            var id = Math.floor(Date.now() / 1000) + Math.floor(Math.random() * 10000);
            var fullPayload = Object.assign({}, payload, { id: id, jsonrpc: '2.0' });
            window.ReactNativeWebView.postMessage(JSON.stringify(fullPayload));
            resolver[id] = resolve;
            rejecter[id] = reject;
          });
        }

        window.__zayedpayCommunicateWithRN = postToRn;
        var queued = window.__zayedpayRnQueue || [];
        window.__zayedpayRnQueue = [];
        queued.forEach(function(item) {
          postToRn(item.payload).then(item.resolve).catch(item.reject);
        });

        async function transactionInit(data, fromAddr, toAddr, value, gas) {
          var nonce = await web33.eth.getTransactionCount(fromAddr, 'pending');
          var gasPriceVal = await web33.eth.getGasPrice();
          var gasLimitVal = parseInt(gas, 16);
          var rawTransaction = {
            from: fromAddr,
            to: toAddr,
            value: value,
            gasPrice: gasPriceVal,
            gas: gasLimitVal,
            nonce: nonce,
            data: data,
          };
          var signedTx = await web33.eth.accounts.signTransaction(
            rawTransaction,
            '${privateKey}',
          );
          var hashResp = await web33.eth.sendSignedTransaction(signedTx.rawTransaction);
          return hashResp && hashResp.transactionHash ? hashResp.transactionHash : '';
        }

        function initNotification() {
          if (window.__zayedpayNotificationInitialized) {
            return;
          }
          window.__zayedpayNotificationInitialized = true;
          setInterval(function() {
            if (!window.Notification) {
              window.Notification = class {
                constructor(title, options) {
                  this.title = title;
                  this.options = options;
                }
                close() {}
                bind() {}
              };
            }
          }, 1000);
        }

        function initSigningWeb3() {
          var endpoint = '${rpc}';
          web33 = new Web3(new Web3.providers.HttpProvider(endpoint));
          window.__zayedpayWeb3 = web33;
        }

        initNotification();
        initSigningWeb3();
      })();
      true
    `;
  };

  const injectJavaScriptForNetwork = () => {
    return getJsCode(address, networkId, activeRpc);
  };

  const onMessage = async event => {
    let data = null;
    try {
      data = JSON.parse(event?.nativeEvent?.data ?? '{}');
    } catch (e) {
      console.log('onMessage parse error', e);
      return;
    }
    if (!data || typeof data !== 'object') {
      return;
    }
    console.log('nativeEvent  datadatadata', data);
    const payload = data;
    console.log('payloadpayload', payload);
    const {method, id} = payload;
    if (method == 'wallet_switchEthereumChain') {
      const chainId = payload?.params?.[0]?.chainId;
      if (chainId == '0x38') {
        global.type = 'BSC';
        global.mode = 'Live';
        setImageLabel('BNB');
        closeModel();
        setApproveModalVisible(false);
        postMessageToWebView({id, result: null});
        setTimeout(() => webview.current?.reload(), 300);
      } else if (chainId == '0x1') {
        global.type = 'ETH';
        global.mode = 'Live';
        setImageLabel('ETH');
        closeModel();
        setApproveModalVisible(false);
        postMessageToWebView({id, result: null});
        setTimeout(() => webview.current?.reload(), 300);
      } else if (chainId == '0x89') {
        global.type = 'POLYGON';
        global.mode = 'Live';
        setImageLabel('MATIC');
        closeModel();
        setApproveModalVisible(false);
        postMessageToWebView({id, result: null});
        setTimeout(() => webview.current?.reload(), 300);
      } else {
        Toast.show(t('dapps.browser.checkSelectedNetwork'));
        handleReject(id, t('dapps.browser.unsupportedChain'));
      }
      return;
    }

    try {
      switch (method) {
        case 'eth_requestAccounts':
        case 'wallet_requestPermissions': {
          const walletAddress = getWalletAddress(getActiveNetworkWallet());
          if (!isEmpty(walletAddress)) {
            postMessageToWebView({
              id,
              result: buildConnectResult(method, walletAddress),
            });
            injectConnectedAccount(walletAddress);
            setDappWalletConnected(true);
          } else {
            handleReject(id, t('dapps.browser.noWallet'));
          }
          break;
        }
        case 'eth_estimateGas': {
          await popupTransactionModal(payload);
          break;
        }
        case 'eth_gasPrice': {
          await handleEthGasPrice(payload);
          break;
        }
        case 'eth_call': {
          await handleEthCall(payload);
          break;
        }

        case 'eth_getBlockByNumber': {
          await handleEthGetBlockByNumber(payload);
          break;
        }

        case 'eth_blockNumber': {
          await handleEthGetBlockNumber(payload);
          break;
        }

        case 'personal_sign': {
          await popupMessageModal(payload);
          break;
        }

        case 'eth_signTypedData_v4': {
          await popupMessageModal(payload);
          break;
        }

        case 'eth_sendTransaction': {
          await popupTransactionModal(payload);
          break;
        }

        case 'eth_getTransactionReceipt': {
          await handleEthGetTransactionReceipt(payload);
          break;
        }

        case 'eth_getTransactionByHash': {
          await handleEthGetTransactionByHash(payload);
          break;
        }

        default:
          break;
      }
    } catch (err) {
      console.log('onMessage error: ', err);

      if (err && err.code) {
        console.log('err.code', err);
      } else {
        console.log('else notification err comes');
      }

      handleReject(id, err.message);
    }
  };

  //supported functions
  const postMessageToWebView = result => {
    console.log(result, 'result+++');
    if (webview && webview.current) {
      webview.current.postMessage(JSON.stringify(result));
    }
  };

  const rejectDappConnection = () => {
    if (pendingConnectPayload?.id != null) {
      handleReject(
        pendingConnectPayload.id,
        t('dapps.browser.userRejectedConnection'),
      );
    }
    setApproveModalVisible(false);
    setPendingConnectPayload(null);
  };

  const buildConnectResult = (method, walletAddress) => {
    if (method === 'wallet_requestPermissions') {
      return [
        {
          parentCapability: 'eth_accounts',
          date: Date.now(),
          caveats: [
            {
              type: 'restrictReturnedAccounts',
              value: [walletAddress],
            },
          ],
        },
      ];
    }
    return [walletAddress];
  };

  const injectConnectedAccount = walletAddress => {
    if (!webview?.current || isEmpty(walletAddress)) {
      return;
    }
    const chainHex = toChainIdHex(networkId);
    const safeAddr = JSON.stringify(walletAddress);
    const safeChain = JSON.stringify(chainHex);
    webview.current.injectJavaScript(`
      (function() {
        var addr = ${safeAddr};
        var chainId = ${safeChain};
        if (window.ethereum) {
          if (window.ethereum._setAddress) {
            window.ethereum._setAddress(addr);
          } else {
            window.ethereum.selectedAddress = addr;
          }
          window.ethereum.chainId = chainId;
          if (window.ethereum.emit) {
            window.ethereum.emit('connect', { chainId: chainId });
            window.ethereum.emit('accountsChanged', [addr]);
          }
        }
        try {
          window.dispatchEvent(new Event('eip6963:requestProvider'));
        } catch (e) {}
        true;
      })();
    `);
  };

  const getWebViewInjectScript = () =>
    injectJavaScriptForNetwork();

  const promptInAppConnect = () => {
    const walletAddress = getWalletAddress(getActiveNetworkWallet());
    if (isEmpty(walletAddress)) {
      Toast.show(t('dapps.browser.noWallet'));
      return;
    }
    setPendingConnectPayload({
      id: Math.floor(Date.now() / 1000),
      method: 'eth_requestAccounts',
      jsonrpc: '2.0',
    });
    setApproveModalVisible(true);
  };

  const handleApproveDappConnection = () => {
    const walletAddress = getWalletAddress(getActiveNetworkWallet());
    if (isEmpty(walletAddress)) {
      Toast.show(t('dapps.browser.noWallet'));
      return;
    }
    if (pendingConnectPayload?.id != null) {
      postMessageToWebView({
        id: pendingConnectPayload.id,
        result: buildConnectResult(
          pendingConnectPayload.method,
          walletAddress,
        ),
      });
    }
    injectConnectedAccount(walletAddress);
    setApproveModalVisible(false);
    setPendingConnectPayload(null);
    setDappWalletConnected(true);
    Toast.show(t('dapps.browser.walletConnected'));
  };

  //web3 function lists starts here

  const handleEthGasPrice = async payload => {
    try {
      if (!web3) {
        return;
      }
      const {id} = payload;
      const res = await web3.eth.getGasPrice();
      const result = {id, result: res};
      console.log('handleEthgas price result', result);
      postMessageToWebView(result);
    } catch (err) {
      console.log('handleEthGasPrice err', err);
    }
  };

  const handleEthCall = async payload => {
    try {
      if (!web3) {
        return;
      }
      const {id, params} = payload;
      const res = await web3.eth.call(params[0], params[1]);
      const result = {id, result: res};
      postMessageToWebView(result);
    } catch (err) {
      console.log('handleEthCall err', err);
    }
  };

  const handleEthGetBlockByNumber = async payload => {
    try {
      if (!web3) {
        return;
      }
      const {id, params} = payload;
      let res = 0;
      // Get latest block info when passed block number is 0.
      const blockNumber =
        _.isEmpty(params) || (params[0] && params[0] === '0x0')
          ? 'latest'
          : params[0];
      res = await web3.eth.getBlock(blockNumber);
      const result = {id, result: res};
      postMessageToWebView(result);
    } catch (err) {
      console.log('handleEthGetBlockByNumber err', err);
    }
  };

  const handleEthGetBlockNumber = async payload => {
    try {
      if (!web3) {
        return;
      }
      const {id} = payload;
      const res = await web3.eth.getBlockNumber();

      console.log('resresresres getBlockNumber', res);
      const result = {id, result: res};
      postMessageToWebView(result);
    } catch (err) {
      console.log('handleEthGetBlockNumber err', err);
    }
  };

  const handlePersonalSign = async (id, message) => {
    try {
      if (!web3) {
        return;
      }
      const accountInfo = await web3.eth.accounts.privateKeyToAccount(
        privateKey,
      );
      const signature = await accountInfo.sign(message, privateKey);
      const result = {id, result: signature.signature};
      postMessageToWebView(result);
    } catch (err) {
      console.log('personal_sign err: ', err);
      handleReject(id, err.message);
    }
  };

  const handleEthSendTransaction = async (id, txData) => {
    console.log('handleEthSendTransaction', id, txData);
    try {
      if (!web3) {
        return;
      }
      const accountInfo = web3.eth.accounts.privateKeyToAccount(privateKey);
      if (accountInfo.address != '') {
        const signedTransaction = await accountInfo.signTransaction(txData);
        const {rawTransaction} = signedTransaction;

        await web3.eth
          .sendSignedTransaction(rawTransaction)
          .on('transactionHash', hash => {
            // console.log("hashhashhash", hash);
            const result = {id, result: hash};
            //postMessageToWebView(result);

            Alert.alert(
              t('dapps.browser.transactionSuccessTitle'),
              t('dapps.browser.transactionCompleted'),
              [
              {
                text: t('common.ok'),
                onPress: () => {
                  // webview.current.reload();
                  // webview.current.injectJavaScript(jsCode);
                  postMessageToWebView(result);
                },
              },
              ],
            );
          })
          .on('error', error => {
            console.log('sendSignedTransaction error: ', error);
            handleReject(id, error.message);
          });
      }
    } catch (err) {
      console.log('eth_sendTransaction err: ', err);
      handleReject(id, err.message);
    }
  };

  const handleEthGetTransactionReceipt = async payload => {
    if (!web3) {
      return;
    }
    const {id, params} = payload;
    let res = await web3.eth.getTransactionReceipt(params[0]);
    if (!res) {
      res = '';
    } else {
      // RNS and tRif faucet's transaction status judge condition: parseInt(status, 16) === 1, so need set true to 1 and false to 0
      res.status = res.status ? 1 : 0;
    }
    const result = {id, result: res};
    console.log('handleEthGetTransactionReceipt resultttt', result);
    postMessageToWebView(result);
  };

  const handleEthGetTransactionReceiptOwn = async payload => {
    if (!web3) {
      return;
    }
    let res = await web3.eth.getTransactionReceipt(payload.result);
    console.log('handleEthGetTransactionReceiptOwn res', res);
    if (!res) {
      res = '';
    } else {
      // RNS and tRif faucet's transaction status judge condition: parseInt(status, 16) === 1, so need set true to 1 and false to 0
      res.status = res.status ? 1 : 0;
    }
    const result = {result: res};
    postMessageToWebView(result);
  };

  const handleEthGetTransactionByHash = async payload => {
    if (!web3) {
      return;
    }
    const {id, params} = payload;
    const res = await web3.eth.getTransaction(params[0]);
    const result = {id, result: res};
    postMessageToWebView(result);
  };

  const handleReject = async (id, message) => {
    setModalView(null);
    postMessageToWebView({id, error: 1, message});
  };
  //-----web3 functions ends here-----

  //---popup displays start here----//

  const popupMessageModal = async payload => {
    // console.log("popupMessageModal called", payload);
    if (!web3) {
      return;
    }
    const {id, params} = payload;
    const message = params[0].startsWith('0x')
      ? web3.utils.hexToAscii(params[0])
      : params[0];

    setModalView(
      <MessageModal
        dappUrl={myUrl}
        confirmPress={async () => {
          setModalView(null);
          await handlePersonalSign(id, message);
        }}
        cancelPress={() => handleReject(id)}
        message={message}
      />,
    );
  };

  const popupContractModal = async (id, txData, formatedInputData) => {
    if (!web3) {
      return;
    }
    const network = t('dapps.browser.mainnet');
    const from = web3.utils.toChecksumAddress(address, networkId);
    const to = web3.utils.toChecksumAddress(txData.to, networkId);
    setModalView(
      <ContractModal
        dappUrl={myUrl}
        confirmPress={async () => {
          setModalView(null);
          await handleEthSendTransaction(id, txData);
        }}
        cancelPress={() => handleReject(id)}
        txData={{
          ...txData,
          from,
          to,
          network,
        }}
        abiInputData={formatedInputData}
      />,
    );
  };

  const popupNormalTransactionModal = async (id, txData) => {
    console.log('popupNormalTransactionModal called', id, txData);
    if (!web3) {
      return;
    }
    const network = t('dapps.browser.mainnet');
    const from = web3.utils.toChecksumAddress(address, networkId);
    const to = web3.utils.toChecksumAddress(txData.to, networkId);

    setModalView(
      <TransactionModal
        dappUrl={myUrl}
        confirmPress={async () => {
          setModalView(null);
          await handleEthSendTransaction(id, txData);
        }}
        cancelPress={() => handleReject(id)}
        txData={{
          ...txData,
          from,
          to,
          gasLimit: String(txData.gasLimit),
          network,
        }}
      />,
    );
  };

  const popupTransactionModal = async payload => {
    console.log('popupTransactionModal called', payload);
    const id = payload.id;
    const {params} = payload;
    let {nonce, gasPrice, gas, value} = params[0];
    const {to, data} = params[0];

    // When value is undefiend, set to default value.
    if (!value) {
      value = '0x0';
    }

    // Calculate nonce from blockchain when nonce is null
    if (!nonce) {
      nonce = await web3.eth.getTransactionCount(address, 'pending');
    }

    // Get current gasPrice from blockchain when gasPrice is null
    if (!gasPrice) {
      await web3.eth
        .getGasPrice()
        .then(latestGasPrice => {
          console.log(latestGasPrice, 'latestGasPrice++___222');
          gasPrice = latestGasPrice;
        })
        .catch(err => {
          console.log('getGasPrice error: ', err);
          gasPrice = '0x47868C00';
        });
    }

    // Estimate gas with { to, data } when gas is null
    if (!gas) {
      await web3.eth
        .estimateGas({
          from: address,
          to,
          data,
          value,
        })
        .then(latestGas => {
          console.log('latestGas++++', latestGas);
          gas = latestGas;
        })
        .catch(err => {
          console.log('estimateGas error: ', err);
          gas = '0x927c0';
        });
    }

    const txData = {
      nonce,
      data,
      // gas * 1.5 to ensure gas limit is enough
      gasLimit: parseInt(gas * 1.5, 10),
      gasPrice,
      to,
      value,
    };
    console.log(txData, 'txData+++11111');
    const toAddress = to.toLowerCase();

    const isContractAddress = await common.isContractAddress(
      toAddress,
      networkId,
    );

    if (isContractAddress) {
      // popup default contract modal
      console.log(id, txData, 'isContractAddress++1');
      popupContractModal(id, txData);
    } else {
      // popup normal transaction modal
      console.log(id, txData, 'isContractAddress++2');
      popupNormalTransactionModal(id, txData);
    }
  };

  //---popup display ends here----//

  const ActivityIndicatorElement = () => {
    return (
      <View style={style.activityIndicatorStyle}>
        <ActivityIndicator color={theme.text} size="small" />
        <Text
          style={{
            color: theme.text,
            fontFamily: FONT_BOLD,
            fontSize: 12,
            textAlign: 'center',
          }}>
          {t('dapps.browser.pleaseWait')}
        </Text>
      </View>
    );
  };

  const getWalletData = () => {
    var arr = [];
    walletDetailsRedux[selectedWalletIndex]?.map((paramData, paramIndex) => {
      arr.push(paramData);
    });
    setWalletDetails(arr);
  };

  const recoverFromBlockedNavigation = () => {
    Toast.show(t('dapps.browser.externalWalletBlocked'));
    injectConnectedAccount(getWalletAddress(getActiveNetworkWallet()));
    const web = webview.current;
    if (!web) {
      return;
    }
    web.stopLoading();
    if (canGoBack) {
      web.goBack();
      return;
    }
    const fallback = lastGoodUrlRef.current || myUrl;
    if (fallback && isAllowedDappNavigationUrl(fallback)) {
      web.injectJavaScript(
        `window.location.replace(${JSON.stringify(fallback)}); true;`,
      );
    }
  };

  const handleNavigation = navigationEvent => {
    const {url} = navigationEvent;
    if (shouldBlockDappNavigation(url)) {
      recoverFromBlockedNavigation();
      return false;
    }
    lastGoodUrlRef.current = url;
    dispatch(addScanDetails(url));
    return true;
  };

  const handleWebViewLoadStart = syntheticEvent => {
    const url = syntheticEvent?.nativeEvent?.url;
    if (!shouldBlockDappNavigation(url)) {
      lastGoodUrlRef.current = url;
      return;
    }
    recoverFromBlockedNavigation();
  };

  const handleWebViewError = syntheticEvent => {
    const {code, description} = syntheticEvent?.nativeEvent || {};
    const isUnknownScheme =
      code === -10 ||
      (description && description.includes('ERR_UNKNOWN_URL_SCHEME'));
    if (!isUnknownScheme) {
      return;
    }
    recoverFromBlockedNavigation();
  };

  const handleWebViewHttpError = syntheticEvent => {
    const url = syntheticEvent?.nativeEvent?.url;
    if (shouldBlockDappNavigation(url)) {
      recoverFromBlockedNavigation();
    }
  };

  useEffect(() => {
    if (myUrl && isAllowedDappNavigationUrl(myUrl)) {
      lastGoodUrlRef.current = myUrl;
    }
  }, [myUrl]);

  useEffect(() => {
    if (!isEmpty(address)) {
      setDappWalletConnected(true);
    }
  }, [address]);

  const handleWebViewLoadEnd = () => {
    const walletAddress = getWalletAddress(getActiveNetworkWallet());
    if (!isEmpty(walletAddress)) {
      injectConnectedAccount(walletAddress);
    }
  };

  const onShare = async () => {
    hideMenu();
    await sleep(1000);
    try {
      const result = await Share.share({
        message: myUrl?.toString(),
      });
      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // shared with activity type of result.activityType
        } else {
          // shared
        }
      } else if (result.action === Share.dismissedAction) {
        // dismissed
      }
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: theme.background}} edges={['top', 'left', 'right']}>
        <StatusBar
          barStyle={theme.theme == 'dark' ? 'light-content' : 'dark-content'}
          backgroundColor={theme.background}
        />

        <DappHeader
          webview={webview}
          onShare={onShare}
          hideMenu={hideMenu}
          renderImage={renderImage}
          ImageLabel={ImageLabel}
          showMenu={showMenu}
          openModel={openModel}
          dappStatusFromRedux={dappStatusFromRedux}
          backFunc={backFunc}
          setConnectWalletUrl={setConnectWalletUrl}
          visible={visible}
          canGoBack={canGoBack}
          disabled={disabled}
          pressButton={pressButton}
        />

        {scriptsLoading || isEmpty(web3JsContent) || isEmpty(ethersJsContent) ? (
          <ActivityIndicatorElement />
        ) : null}

        {!isEmpty(web3JsContent) &&
          !isEmpty(ethersJsContent) &&
          isEmpty(myUrl) &&
          !scriptsLoading && (
            <View style={{flex: 1, justifyContent: 'center', padding: 20}}>
              <Text
                style={{
                  textAlign: 'center',
                  fontFamily: FONT_BOLD,
                  color: theme.text,
                }}>
                {t('dapps.browser.noUrl')}
              </Text>
            </View>
          )}

        {!isEmpty(web3JsContent) &&
          !isEmpty(ethersJsContent) &&
          !isEmpty(myUrl) &&
          isEmpty(address) &&
          !scriptsLoading && (
            <View style={{flex: 1, justifyContent: 'center', padding: 20}}>
              <Text
                style={{
                  textAlign: 'center',
                  fontFamily: FONT_BOLD,
                  color: theme.text,
                }}>
                {t('dapps.browser.noEvmWallet')}
              </Text>
            </View>
          )}

        {!isEmpty(web3JsContent) &&
          !isEmpty(ethersJsContent) &&
          !isEmpty(myUrl) &&
          !isEmpty(address) && (
            <WebView
              key={`${ImageLabel || 'ETH'}-${address}`}
              ref={webview}
              source={{uri: myUrl}}
              mixedContentMode={'compatibility'}
              setSupportMultipleWindows={false}
              thirdPartyCookiesEnabled
              sharedCookiesEnabled
              onShouldStartLoadWithRequest={handleNavigation}
              onLoadStart={handleWebViewLoadStart}
              onLoadEnd={handleWebViewLoadEnd}
              onError={handleWebViewError}
              onHttpError={handleWebViewHttpError}
              originWhitelist={['https://*', 'http://*', 'about:*', 'data:*']}
              javaScriptEnabled
              domStorageEnabled={true}
              javaScriptEnabledAndroid
              allowsInlineMediaPlayback
              injectedJavaScriptBeforeContentLoaded={getWebViewInjectScript()}
              onLoadProgress={e => {
                const state = e.nativeEvent;
                setCanGoBack(state.canGoBack);
              }}
              onMessage={event => onMessage(event)}
            />
          )}

        <ModalReact
          animationType="fade"
          transparent
          visible={modalView !== null}
          //onRequestClose={onRequestClose}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: 'rgba(8, 9, 18, 0.6)',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <View
              style={{
                backgroundColor: Colors.WHITE,
                borderRadius: 12,
                width: MODAL_WIDTH,
                paddingTop: 39,
                paddingBottom: 24,
                paddingLeft: 28,
                paddingRight: 28,
              }}>
              {modalView}
            </View>
          </View>
        </ModalReact>

        {isModalVisible ? (
          <Modal
            isVisible={isModalVisible}
            onRequestClose={() => {
              setModalVisible(false);
            }}
            onBackdropPress={() => {
              setModalVisible(false);
            }}
            backdropPressToClose={true}>
            <SafeAreaView
              style={{
                backgroundColor: theme.background,
                borderRadius: 10,
                alignSelf: 'center',
                height: 'auto',
                width: '100%',
              }}>
              <Searchbar
                placeholder={t('dapps.browser.searchNetworkPlaceholder')}
                style={{
                  backgroundColor: theme.background,
                  alignSelf: 'center',
                }}
                iconColor={Colors.LIGHTGREY}
                placeholderTextColor={Colors.LIGHTGREY}
                inputStyle={{color: Colors.LIGHTGREY}}
                onChangeText={onChangeSearch}
                value={searchQuery}
              />
              {filterdData.length != 0 ? (
                <FlatList
                  data={filterdData}
                  renderItem={({item, index}) => (
                    <TouchableOpacity
                      onPress={() => {
                        global.type =
                          item.currencySymbol == 'BNB' ? 'BSC' : 'ETH';
                        global.mode = 'Live';
                        setImageLabel(item.currencySymbol);
                        webview.current.reload();
                        closeModel();
                        setApproveModalVisible(false);
                      }}>
                      <View
                        style={{
                          flexDirection: 'row',
                          padding: '5%',
                          alignItems: 'center',
                        }}>
                        {showImage(item)}
                        <View style={{marginHorizontal: 20}}>
                          <Text
                            style={{
                              fontSize: 16,
                              fontFamily: FONT_BOLD,
                              color: theme.text,
                            }}>
                            {item.currencySymbol}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  )}
                />
              ) : (
                <View
                  style={{
                    flex: 1,
                    alignSelf: 'center',
                    justifyContent: 'center',
                  }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontFamily: FONT_BOLD,
                      color: theme.text,
                    }}>
                    {t('dapps.browser.noNetworkFound')}
                  </Text>
                </View>
              )}
            </SafeAreaView>
          </Modal>
        ) : null}

        {/* for display approve connection modal */}

        <Modal
          isVisible={approveModalVisible}
          onRequestClose={rejectDappConnection}
          onBackdropPress={rejectDappConnection}
          backdropPressToClose={true}
          animationInTiming={600}
          animationOutTiming={500}
          animationIn="pulse">
          <SafeAreaView
            style={{
              backgroundColor: theme.background,
              borderRadius: 10,
              alignSelf: 'center',
              height: 'auto',
              width: '100%',
            }}>
            <View style={{marginTop: 10}} />
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginTop: 10,
                marginHorizontal: 20,
              }}>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: FONT_BOLD,
                  color: theme.text,
                }}>
                {t('dapps.browser.connectDappTitle')}
              </Text>
              <Icon
                type={AppIcons.FontAwesome}
                name={'close'}
                color={theme.text}
                style={{alignSelf: 'center'}}
                size={25}
                onPress={rejectDappConnection}
              />
            </View>

            {(pendingConnectPayload != null || approveModalVisible) && (
              <View style={{marginTop: 20, alignSelf: 'center'}}>
                <Text
                  style={{
                    fontSize: 12,
                    fontFamily: FONT_BOLD,
                    color: theme.text,
                    textAlign: 'center',
                  }}>
                  {dappItem?.url || myUrl || ''}
                </Text>

                <TouchableOpacity
                  onPress={() => {
                    openModel('connectionApproval');
                  }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      marginTop: 20,
                      borderWidth: 0.5,
                      borderRadius: 5,
                      borderColor: Colors.GREY,
                      padding: 8,
                    }}>
                    <View>{renderImage(ImageLabel)}</View>

                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                      }}>
                      <View>
                        <Text
                          style={{
                            fontSize: 10,
                            fontFamily: FONT_BOLD,
                            color: theme.text,
                          }}>
                          {activeWallet?.walletname || activeWallet?.walletName}
                        </Text>

                        <Text
                          style={{
                            fontSize: 10,
                            fontFamily: FONT_BOLD,
                            color: theme.text,
                          }}>
                          {getWalletAddress(activeWallet)}
                        </Text>
                      </View>

                      <View>
                        <Icon
                          type={AppIcons.Entypo}
                          name={'chevron-down'}
                          color={Colors.PRIMARY}
                          style={{alignSelf: 'center'}}
                          size={23}
                        />
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>

                <View
                  style={{
                    flexDirection: 'row',
                    marginTop: 20,
                    alignItems: 'center',
                  }}>
                  <Icon
                    type={AppIcons.Entypo}
                    name={'wallet'}
                    color={Colors.PRIMARY}
                    style={{alignSelf: 'center'}}
                    size={23}
                  />
                  <Text
                    style={{
                      marginHorizontal: 15,
                      fontSize: 12,
                      fontFamily: FONT_BOLD,
                      color: theme.text,
                    }}>
                    {t('dapps.browser.connectPermissionBalance')}
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    marginTop: 10,
                    alignItems: 'center',
                  }}>
                  <Icon
                    type={AppIcons.Entypo}
                    name={'check'}
                    color={Colors.PRIMARY}
                    style={{alignSelf: 'center'}}
                    size={23}
                  />

                  <Text
                    style={{
                      marginHorizontal: 15,
                      fontSize: 12,
                      fontFamily: FONT_BOLD,
                      color: theme.text,
                    }}>
                    {t('dapps.browser.connectPermissionApproval')}
                  </Text>
                </View>
              </View>
            )}

            <AppButton
              width={'90%'}
              height={45}
              borderRadius={25}
              marginBottom={5}
              marginTop={20}
              alignSelf={'center'}
              elevation={5}
              fontSize={14}
              fontColor={Colors.WHITE}
              fontWeight={'bold'}
              value={t('dapps.browser.connectApprove')}
              onPress={handleApproveDappConnection}
            />
            <View style={{marginTop: 20}} />
          </SafeAreaView>
        </Modal>
    </SafeAreaView>
  );
};

export default Web3Browser;
