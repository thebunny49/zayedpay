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
  SafeAreaView,
  TouchableOpacity,
  StatusBar,
  Alert,
  BackHandler,
  Share,
} from 'react-native';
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
import {WalletConstants} from '../../../config/Wallet/WalletConstants';

const Web3Browser = props => {
  const navigation = useNavigation();

  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);
  const dispatch = useDispatch();

  const web3JsContent = props?.route?.params?.web3JsContent;
  const ethersJsContent = props?.route?.params?.ethersJsContent;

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

  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const selectedWallet = useSelector(
    state => state.selectedCurrencyListReducer.selectedList,
  );

  const walletDetailsRedux = useSelector(
    state => state.walletReducer.walletList,
  );

  const url = dappStatusFromRedux?.item?.url;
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
    if (!isEmpty(walletDetailsRedux) && selectedWalletIndex != undefined)
      getWalletData();
  }, [walletDetailsRedux, selectedWalletIndex]);

  useEffect(() => {
    var arr = [];

    selectedWallet.map((item, index) => {
      if (item.currencySymbol == 'ETH' || item.currencySymbol == 'BNB') {
        arr.push(item);
      }
    });
    setImageLabel(arr[0]?.currencySymbol);
    global.type = arr[0]?.currencySymbol == 'BNB' ? 'BSC' : 'ETH';
    global.mode = 'Live';

    var ethIndex = walletDetails?.findIndex(
      val => val && val.currencySymbol === 'ETH',
    );

    var bnbIndex = walletDetails?.findIndex(
      val => val && val.currencySymbol === 'BNB',
    );

    var ethObject = walletDetails?.filter(x => x.currencySymbol === 'ETH');
    var bnbObject = walletDetails?.filter(x => x.currencySymbol === 'BNB');

    var network = [];

    if (ethIndex != -1) {
      network.push(ethObject[0]);
    }
    if (bnbIndex != -1) {
      network.push(bnbObject[0]);
    }

    setState({data: network, loading: false});

    if (
      new RegExp(
        '([a-zA-Z0-9]+://)?([a-zA-Z0-9_]+:[a-zA-Z0-9_]+@)?([a-zA-Z0-9.-]+\\.[A-Za-z]{2,4})(:[0-9]+)?(/.*)?',
      ).test(url)
    ) {
      let uri = url.replace(/(^\w+:|^)\/\//, '');
      setUrl('https://' + uri);
    } else {
      setUrl('https://www.google.com/search?q=' + url);
    }
  }, [walletDetails, selectedWallet]);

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
  const bscRpc = 'https://bsc-dataseed1.binance.org/';
  const testNetBsc = 'https://data-seed-prebsc-1-s3.binance.org:8545';
  const ethRpc = WalletConstants.ETH_RPC;
  const Web3 = useMemo(() => {
    try {
      const web3Module = require('web3');
      return web3Module?.default || web3Module;
    } catch (err) {
      console.log('web3 module load error', err);
      return null;
    }
  }, []);
  const rpcUrl = global.type == 'BSC' ? bscRpc : ethRpc;
  const web3 = useMemo(() => (Web3 ? new Web3(rpcUrl) : null), [Web3, rpcUrl]);

  //for open approve modal
  const [modalView, setModalView] = useState(null);
  const [approveModalVisible, setApproveModalVisible] = useState(false);
  const [approvalDetails, setApprovalDetails] = useState(null);

  let address = state?.data[0]?.walletaddress;
  let networkId = global.type == 'BSC' ? 56 : 1;
  let privateKey = state?.data[0]?.privKey;

  const dapp = {
    title: dappStatusFromRedux && dappStatusFromRedux?.item?.title,
    name: {en: dappStatusFromRedux && dappStatusFromRedux?.item?.title},
  };

  const getJsCode = (address, networkId, rpc) => {
    const dappName = dapp.name.en || '';
    return `
      ${ethersJsContent}
      ${web3JsContent}
        (function() {
          if (window.__fxwalletInjected) {
            return;
          }
          window.__fxwalletInjected = true;
          var web33 = "";
          let resolver = {};
          let rejecter = {};

          ${
            Platform.OS === 'ios' ? 'window' : 'document'
          }.addEventListener("message", function(data) {
           
            try {
              const passData = data.data ? JSON.parse(data.data) : data.data;
              console.log("passDatapassDatapassData",passData)
              const { id, result } = passData;
              
              if (result && result.error && rejecter[id]) {
                rejecter[id](new Error(result.message));
                
              } else if (resolver[id]) {
                resolver[id](result);
                
              }
            } catch(err) {
              console.log('listener message err: ', err);
            }
          })

          communicateWithRN = (payload) => {
            return new Promise((resolve, reject) => {
              console.log('JSON.stringify(payload): ', JSON.stringify(payload));
              window.ReactNativeWebView.postMessage(JSON.stringify(payload));
              const { id } = payload;
              resolver[id] = resolve;
              rejecter[id] = reject;
            })
          }

          async function transactionInit(data,fromAddr,toAddr,value,gas,gasPrice)
          {
  
              const nonce = await web33.eth.getTransactionCount(fromAddr, 'pending');
              const gasPriceVal = await web33.eth.getGasPrice();
              const gasLimitVal = parseInt(gas, 16)
             return new Promise(async(resolve, reject) => {

              const rawTransaction = {
                   "from": fromAddr,
                   "to": toAddr,
                   "value": value,
                   "gasPrice": gasPriceVal,
                   "gas": gasLimitVal,
                   "nonce": nonce,
                   "data":data
                  };
  
                  console.log('rawTransactionrawTransaction',rawTransaction);
                  const signedTx = await web33.eth.accounts.signTransaction(rawTransaction,'${privateKey}');
                  console.log('signedTxsignedTx12333333-----1',signedTx.rawTransaction);

                  try{
                       var hashResp = "";

                       hashResp =await web33.eth.sendSignedTransaction(signedTx.rawTransaction);

                       console.log(hashResp,'hashResp');

                       let result = (hashResp && hashResp.transactionHash)?hashResp.transactionHash:"";

                       console.log('result is:',result);

                       resolve(result);
                   }catch(err)
                   {
                       console.log(err,'errerrerr');
                       reject(err);
                   }
              })
                  
          }

          function initNotification() {
            if (window.__fxwalletNotificationInitialized) {
              return;
            }
            window.__fxwalletNotificationInitialized = true;
            setInterval(() => {
              if (!window.Notification) {
                // Disable the web site notification
                const Notification = class {
                  constructor(title, options) {
                    this.title = title;
                    this.options = options;
                  }
      
                  // Override close function
                  close() {
                  }
      
                  // Override bind function
                  bind(notification) {
                  }
                }
      
                window.Notification = Notification;
              }
            }, 1000)
          }

          function initWeb3() {
            // Inject the web3 instance to web site
            const rskEndpoint = '${rpc}';
            const provider = new Web3.providers.HttpProvider(rskEndpoint);
            const web3Provider = new ethers.providers.Web3Provider(provider)
            const web3 = new Web3(rskEndpoint);
            web33 = new Web3(provider);
            // When Dapp is "Money on Chain", webview uses Web3's Provider, others uses Ethers' Provider
            window.ethereum = '${dappName}' === 'Money on Chain' ? provider : web3Provider;
            window.ethereum.selectedAddress = '${address}';
            window.address = '${address}';
            window.ethereum.networkVersion = ${networkId};
            window.ethereum.isTrust = true;
            window.ethereum.web3 = web3;
            window.web3 = web3;

            // Adapt web3 old version (new web3 version move toDecimal and toBigNumber to utils class).
            window.web3.toDecimal = window.web3.utils.toDecimal;
            window.web3.toBigNumber = window.web3.utils.toBN;
            
            const config = {
              isEnabled: true,
              isUnlocked: true,
              networkVersion: ${networkId},
              onboardingcomplete: true,
              selectedAddress: '${address}',
            }

            // Some web site using the config to check the window.ethereum is exist or not
            window.ethereum.publicConfigStore = {
              _state: {
                ...config,
              },
              getState: () => {
                return {
                  ...config,
                }
              }
            }

            window.web3.setProvider(window.ethereum);

            // Override enable function can return the current address to web site
            window.ethereum.enable = () => {
              return new Promise((resolve, reject) => {
                resolve(['${address}']);
              })
            }

            // Adapt web3 old version (new web3 version remove this function)
            window.web3.version = {
              api: '1.2.7',
              getNetwork: (cb) => { cb(null, ${networkId}) },
            }

            window.ethereum.on = (method, callback) => { if (method) {console.log(method)} }
    
            // Adapt web3 old version (need to override the abi's method).
            // web3 < 1.0 using const contract = web3.eth.contract(abi).at(address)
            // web3 >= 1.0 using const contract = new web3.eth.Contract()
            window.web3.eth.contract = (abi) => {
              const contract = new web3.eth.Contract(abi);
              contract.at = (address) => {
                contract.options.address = address;
                return contract;
              }

              const { _jsonInterface } = contract;
              _jsonInterface.forEach((item) => {
                if (item.name && item.stateMutability) {
                  const method = item.name;
                  if (item.stateMutability === 'pure' || item.stateMutability === 'view') {
                    contract[method] = (params, cb) => {
                      console.log('contract method: ', method);
                      contract.methods[method](params).call({ from: '${address}' }, cb);
                    };
                  } else {
                    contract[method] = (params, cb) => {
                      console.log('contract method: ', method);
                      contract.methods[method](params).send({ from: '${address}' }, cb);
                    };
                  }
                }
              });

              return contract;
            }

            // Override the sendAsync function so we can listen the web site's call and do our things
            const sendAsync = async (payload, callback) => {
              let err, res = '', result = '';

              let unixTime = Math.floor(Date.now() / 1000);
              
              payload.id = unixTime;
              payload.jsonrpc = "2.0"
              
              const {method, params,id,jsonrpc} = payload;
             
              try {
                if (method === 'net_version') {
                  result = ${networkId};
                } else if (method === 'eth_chainId') {
                  result = web3.utils.toHex(${networkId});
                } else if (method === 'eth_requestAccounts' || method === 'eth_accounts' || payload === 'eth_accounts') {
                  result = ['${address}'];
                } 
                
                
                else if (method === 'eth_estimateGas')
                {
                    var fromAddr    = (params && params[0] && params[0].from)?params[0].from:"";
                    var toAddr      = (params && params[0] && params[0].to)?params[0].to:"";
                    var value       = (params && params[0] && params[0].value)?params[0].value:"";
                    var data        = (params && params[0] && params[0].data)?params[0].data:"";

                    let estGas = await web33.eth.estimateGas({
                    from:fromAddr,
                    value:value,
                    to: toAddr,
                    data: data})

                    result = estGas;
                }
                else if (method === 'eth_blockNumber')
                {
                    let blockNumberIs = await web33.eth.getBlock("latest");

                    console.log('blockNumberIs121212121:',blockNumberIs);
                    console.log('blockNumberIs:',blockNumberIs.number);
                    result = blockNumberIs.number;
                }
                else if (method === 'eth_sendTransaction')
                {

                     var data        = (params && params[0] && params[0].data)?params[0].data:"";
                     var fromAddr    = (params && params[0] && params[0].from)?params[0].from:"";
                     var toAddr      = (params && params[0] && params[0].to)?params[0].to:"";
                     var value       = (params && params[0] && params[0].value)?params[0].value:"";
                     var gas         = (params && params[0] && params[0].from)?params[0].gas:"";
                     var gasPrice    = (params && params[0] && params[0].to)?params[0].gasPrice:"";

                    let message = "Would you like to approve the transaction ?";
                    let info = message;

                    // WE CAN GET ALERT WHEN USE THIS window.confirm.
                    // HERE GET CONFIRMATION FROM USER BY ALERT
                    let answer = window.confirm(info);


                    if (answer) {
                        console.log('Transaction confirmed by user',answer);
                        result = await transactionInit(data,fromAddr,toAddr,value,gas,gasPrice);
                    }
                    else {
                        console.log('User Canceled the Transaction');
                        result = '0x887sdf';
                    }

                }else if (method === 'eth_getTransactionByHash')
                {
                    let paramsIs = params[0];
                    console.log('Transaction hash:',paramsIs);
                    let hashInfo = await web33.eth.getTransaction(paramsIs);
                    console.log('hashInfo:',hashInfo);
                    result = hashInfo;
                    
                }
                
                else {
                  result = await communicateWithRN(payload);
                }
                console.log("resultresultresultresult",result)
                res = {id, jsonrpc, method, result};
              } catch(err) {
                err = err;
                console.log('sendAsync err: ', err);
              }
              
              console.log('res: ', res);
              if (callback) {
                callback(err, res);
              } else {
                return res || err;
              }
            }

            // ensure window.ethereum.send and window.ethereum.sendAsync are not undefined
            setTimeout(() => {
              if (!window.ethereum.send) {
                window.ethereum.send = sendAsync;
              }
              if (!window.ethereum.sendAsync) {
                window.ethereum.sendAsync = sendAsync;
              }
              if (!window.ethereum.request) {
                window.ethereum.request = (payload) =>
                  new Promise((resolve, reject) =>
                    sendAsync(payload).then((response) =>
                      response.result
                        ? resolve(response.result)
                        : reject(new Error(response.message || 'provider error'))));
              }
            }, 1000)
          }

          initNotification();
          initWeb3();
        }) ();
      true
    `;
  };

  const injectJavaScript = () => {
    const jsCode = getJsCode(address, networkId, ethRpc);
    return jsCode;
  };

  const injectJavaScriptBNB = () => {
    const jsCode = getJsCode(address, 56, bscRpc);
    return jsCode;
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
      if (payload?.params?.[0]?.chainId == '0x38') {
        global.type = 'BSC';
        global.mode = 'Live';
        setImageLabel('BNB');
        // setTimeout(() => {
        //   webview.current.reload();
        // }, 6000);
        closeModel();
        setApproveModalVisible(false);
      } else if (payload?.params?.[0]?.chainId == '0x1') {
        global.type = 'ETH';
        global.mode = 'Live';
        setImageLabel('ETH');
        // setTimeout(() => {
        //   webview.current.reload();
        // }, 6000);

        closeModel();
        setApproveModalVisible(false);
      } else {
        Toast.show('Check your selected network!');
        alert('Check your selected network!');
      }
    }

    try {
      switch (method) {
        case 'eth_requestAccounts': {
          setApproveModalVisible(true);
          setApprovalDetails(event.nativeEvent);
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

            Alert.alert('Success', 'Transaction Completed.', [
              {
                text: 'OK',
                onPress: () => {
                  // webview.current.reload();
                  // webview.current.injectJavaScript(jsCode);
                  postMessageToWebView(result);
                },
              },
            ]);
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
    const network = 'Mainnet';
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
    const network = 'Mainnet';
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
            fontFamily: Fonts.Bold,
            fontSize: 12,
            textAlign: 'center',
          }}>
          Please Wait..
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

  const handleNavigation = navigationEvent => {
    const {url} = navigationEvent;
    dispatch(addScanDetails(url));
    return true;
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
    <>
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: theme.background,
        }}
      />
      <SafeAreaView style={{flex: 1}}>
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

        {isEmpty(web3JsContent) || isEmpty(ethersJsContent) ? (
          <ActivityIndicatorElement />
        ) : null}

        {!isEmpty(web3JsContent) &&
          !isEmpty(ethersJsContent) &&
          global.type == 'ETH' && (
            <WebView
              ref={webview}
              source={{uri: myUrl}}
              mixedContentMode={'compatibility'}
              setSupportMultipleWindows={connectWalletUrl}
              onShouldStartLoadWithRequest={handleNavigation}
              originWhitelist={['*']}
              javaScriptEnabled
              domStorageEnabled={true}
              javaScriptEnabledAndroid
              injectedJavaScriptBeforeContentLoaded={injectJavaScript()}
              onLoadProgress={e => {
                const state = e.nativeEvent;
                setCanGoBack(state.canGoBack);
              }}
              onMessage={event => onMessage(event)}
            />
          )}

        {!isEmpty(web3JsContent) &&
          !isEmpty(ethersJsContent) &&
          global.type == 'BSC' && (
            <WebView
              ref={webview}
              source={{uri: myUrl}}
              mixedContentMode={'compatibility'}
              setSupportMultipleWindows={connectWalletUrl}
              onShouldStartLoadWithRequest={handleNavigation}
              originWhitelist={['*']}
              javaScriptEnabled
              domStorageEnabled={true}
              javaScriptEnabledAndroid
              injectedJavaScriptBeforeContentLoaded={injectJavaScriptBNB()}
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
                placeholder="Search Network"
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
                              fontFamily: Fonts.Bold,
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
                      fontFamily: Fonts.Bold,
                      color: theme.text,
                    }}>
                    No Network Found!
                  </Text>
                </View>
              )}
            </SafeAreaView>
          </Modal>
        ) : null}

        {/* for display approve connection modal */}

        <Modal
          isVisible={approveModalVisible}
          onRequestClose={() => {
            setApproveModalVisible(false);
          }}
          onBackdropPress={() => {
            setApproveModalVisible(false);
          }}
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
                  fontFamily: Fonts.Bold,
                  color: theme.text,
                }}>
                Connect Dapp
              </Text>
              <Icon
                type={AppIcons.FontAwesome}
                name={'close'}
                color={theme.text}
                style={{alignSelf: 'center'}}
                size={25}
                onPress={() => {
                  setApproveModalVisible(false);
                }}
              />
            </View>

            {approvalDetails != null && (
              <View style={{marginTop: 20, alignSelf: 'center'}}>
                <Text
                  style={{
                    fontSize: 12,
                    fontFamily: Fonts.Bold,
                    color: theme.text,
                    textAlign: 'center',
                  }}>
                  {approvalDetails.url}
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
                            fontFamily: Fonts.Bold,
                            color: theme.text,
                          }}>
                          {state && state.data[0].walletname}
                        </Text>

                        <Text
                          style={{
                            fontSize: 10,
                            fontFamily: Fonts.Bold,
                            color: theme.text,
                          }}>
                          {state && state.data[0].walletaddress}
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
                      fontFamily: Fonts.Bold,
                      color: theme.text,
                    }}>
                    View your wallet balance and activity.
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
                      fontFamily: Fonts.Bold,
                      color: theme.text,
                    }}>
                    Request approval for transactions.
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
              value={'CONNECT'}
              onPress={() => {}}
            />
            <View style={{marginTop: 20}} />
          </SafeAreaView>
        </Modal>
      </SafeAreaView>
    </>
  );
};

export default Web3Browser;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    headerStyle: {
      height: 55,
      backgroundColor: Colors.PRIMARY,
    },
    largeFont: {
      color: Colors.WHITE,
      fontFamily: Fonts.Bold,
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
  });
