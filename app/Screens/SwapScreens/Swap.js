import React, {useState, useEffect, useRef, useContext} from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import Toast from 'react-native-simple-toast';
import Modal from 'react-native-modal';
import {Fonts} from '../../assets/Fonts/Fonts';
import themeContext from '../../Global/Theme/themeContext';
import Icon, {AppIcons} from '../../Global/Components/AppIcons';
import {Colors} from '../../Global/Theme/Colors';
import {Searchbar} from 'react-native-paper';
import {useFocusEffect} from '@react-navigation/native';
import 'react-native-get-random-values';
import '@ethersproject/shims';
import {ethers} from 'ethers';
import BEP20 from '../../ABI/BEP20.json';
import {convert} from '../../Global/Helper/convert';
import {fromWei} from '../../Global/Helper/bigIntSafe';
import {getTokenDetail, getLPDetails} from './SwapActions';
import AppLoader from '../../Global/Components/AppLoader';
import {useSelector, useDispatch} from 'react-redux';
import AppButton from '../../Global/Components/AppButton';
import RBSheet from 'react-native-raw-bottom-sheet';
import AppInput from '../../Global/Components/AppInput';
import {useNavigation} from '@react-navigation/native';

import {allowedPairs} from '../../Redux/Actions/allowedPairs';

import {
  listToTokenMapValue,
  tryParseAmount,
  formatExecutionPrice,
  getMinumumReceived,
  getMethod,
  addmultiply,
  swapTradeExactOut,
  computeTradePriceBreakdown,
  getBestTokens,
  getAllowedPairs,
  SwapTradeExactIn,
} from './Pancake/hooks';

import {
  swapping,
  swapBalances,
  getUserBalance,
  getBnbBalance,
  getEstimateGasSwap,
  gasCalculation,
} from './SwapRoute';
import {CurrencyImages} from '../../assets/Images/CurrencyImages';
import isEmpty from '../../Global/Helper/isEmpty';
import {sleep} from '../../Global/Helper/Sleep';
import {Images} from '../../assets/Images/Images';
import LinearGradient from 'react-native-linear-gradient';
// import Fxtokenlist from '../../Global/localDb/FxTokenList.json';
import {WalletConstants} from '../../config/Wallet/WalletConstants';
import {
  getActiveBnbSwapNetwork,
  setActiveBnbSwapNetwork,
  isBnbSwapNetworkKey,
} from '../../config/Swap/bnbSwapConfig';
import {
  walletRowMatchesBnbSwapNetwork,
  resolveBnbSwapWalletAddress,
} from '../../config/Swap/swapWalletNetworks';
import {
  buildBnbSwapTokenList,
  findWalletRowForSwapToken,
} from '../../config/Swap/buildBnbSwapTokenList';
import {getCustomNetworks} from '../../BlockChainActions/NetworkStore';
import {transferCrypto} from '../../BlockChainActions/Wallet';
import {SaveCommissionApi, SwapTokenListApi} from '../../api/Actions';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {useTranslation} from 'react-i18next';
import {toFixedDown} from '../../Global/Helper/HelperJSFunc';

var initialData = {
  name: '',
  symbol: '',
  address: '',
  logoURI: '',
  amount: '',
  decimals: '',
  showamount: 0.0,
  newtoken: '',
};

var initialLP = {
  reserve0: 0,
  reserve1: 0,
  LPAddress: '0x0000000000000000000000000000000000000000',
};

var initialData1 = {
  priceper: 0,
  priceperinvert: 0,
  minimumReceived: 0,
  liquidityFee: 0,
  priceimpact: 0,
  fromamount: 0,
  fromdecimal: 0,
  toamount: 0,
  todecimal: 0,
  saveFromAmount: 0,
  saveToAmount: 0,
  path: [],
  isRoutes: [],
};

const Swap = props => {
  const theme = useContext(themeContext);
  const styles = myStyle(theme);
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {
    setModalVisible3,
    isModalVisible3,
    adminFeeData,
    networkName,
    loader,
    setLoader,
    percentDecimailRetrict,
    setPercentDecimailRetrict
  } = props;
  const {t} = useTranslation();
  const bnbSwap = () => getActiveBnbSwapNetwork();

  useEffect(() => {
    if (!isBnbSwapNetworkKey(networkName)) {
      return;
    }
    setActiveBnbSwapNetwork(networkName);
    setalltokenList([]);
    setTokenList([]);
    setfromValue(initialData);
    settoValue(initialData);
  }, [networkName]);
  const selectedWallet = useSelector(
    state => state.selectedCurrencyListReducer.selectedList,
  );
  const allowList = useSelector(state => state.allowedPairReducer);

  const walletDetailsFromRedux = useSelector(
    state => state.walletDetailReducer.currencyList,
  );
  const tokenLists = useSelector(state => state.tokenListsReducer.tokenLists);
  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );

  const refRBSheet = useRef();
  const refRBSheet2 = useRef();
  const [refreshing, setRefreshing] = useState(false);
  const [walletArr, setWalletArr] = useState([]);
  const [isModalVisible, setModalVisible] = useState(false);
  const [isModalVisible1, setModalVisible1] = useState(false);
  const [isModalVisible2, setModalVisible2] = useState(false);
  const [fiatValue, setFiatValue] = useState({
    fromFiat: 0,
    toFiat: 0,
    enterFrom: 0,
    enterTo: 0,
  });

  const [isnoteModel, setNoteModel] = useState({
    visible: false,
    content: '',
    hash: '',
  });
  const [track, setTrack] = useState();
  const [searchToken, setsearchToken] = useState('');
  const [alltokenList, setalltokenList] = useState([]);

  ///////////////////////////////////////
  const [tokenList, setTokenList] = useState([]);
  const [fromValue, setfromValue] = useState(initialData);
  const [toValue, settoValue] = useState(initialData);
  const [swapcurrent, setswapcurrent] = useState('');
  const [frombalance, setfrombalance] = useState({
    balance: 0,
    balanceOf: 0,
  });
  const [tobalance, settobalance] = useState({balance: 0, balanceOf: 0});
  const [approvebtn, setapprovebtn] = useState(false);
  const [insufficienterror, setinsufficienterror] = useState(false);
  const [checkallowance, setcheckallowance] = useState(false);
  const [showswap, setshowswap] = useState(false);
  const [slippageValue, setslippageValue] = useState(0.1);
  const [enterValue, setenterValue] = useState(0);
  const [isChange, setisChange] = useState(false);
  const [lpReserves, setlpReserves] = useState(initialLP);
  const [tokenChange, settokenChange] = useState(false);

  ////////////swap model
  const [percentageval, setPercentageval] = useState('0.1');
  const [minutes, setMinutes] = useState(5);
  const [button1, setButton1] = useState(true);
  const [button2, setButton2] = useState(false);
  const [button3, setButton3] = useState(false);

  const [BNBBal, setBNBBal] = useState(0);
  const [fee, setfee] = useState(0);

  ///////////////////
  const inputEl = useRef(null);
  const inputEl2 = useRef(null);
  const inputEl01 = useRef(null);
  const inputEl02 = useRef(null);
  const swapWalletAddressRef = useRef('');

  const getSwapWallet = () => {
    if (swapWalletAddressRef.current) {
      return swapWalletAddressRef.current;
    }
    const slice = walletList[selectedWalletIndex] || [];
    return (
      resolveBnbSwapWalletAddress(walletArr, slice) ||
      walletArr[0]?.walletaddress ||
      ''
    );
  };

  /********************** */
  const [isPair, setisPair] = useState(true);
  const [pairs, setpairs] = useState([]);
  const [swapdata, setswapdata] = useState(initialData1);
  const [best_to_check_trades, setbest_to_check_trades] = useState([]);
  const [Insufficienttoken, setInsufficienttoken] = useState('');
  const [insufficientliqerror, setinsufficientliqerror] = useState(false);
  const [swaploading, setswaploading] = useState(false);
  

  /********************** */

  useFocusEffect(
    React.useCallback(() => {
      walletDetails();
      return () => {
        inputEl01?.current?.clear();
        inputEl02?.current?.clear();
        // Once the Screen gets blur Remove Event Listener
      };
    }, [
      selectedWallet,
      networkName,
      walletList,
      selectedWalletIndex,
      tokenLists,
    ]),
  );

  /********************** */
  // console.log(adminFeeData, 'adminFeeData');

  async function loadPairs(from, to) {
    setisPair(false);
    let loadedPairs = [];
    try {
      var allList = alltokenList;
      const params = {
        address:
          getSwapWallet() || '',
      };
      if (allList && allList.length == 0) {
        allList = tokenList;
      }
      if (allList && allList.length == 0) {
        const customNetworks = await getCustomNetworks();
        const slice = walletList[selectedWalletIndex] || [];
        const enabledOnChain = slice.filter(
          row =>
            row?.enabledStatus !== false &&
            walletRowMatchesBnbSwapNetwork(row, networkName, customNetworks),
        );
        allList = buildBnbSwapTokenList({
          tokenLists: tokenLists || [],
          walletRows: enabledOnChain,
          activeChainId: bnbSwap().chainId,
          nativeWbnb: bnbSwap().wbnb,
          customNetworks,
        });
        if (allList?.length) {
          setTokenList(allList);
          setalltokenList(allList);
        }
      }

      let index2 = allList.findIndex(
        val => val.address.toLowerCase() === from.toLowerCase(),
      );
      let index3 = allList.findIndex(
        val => val.address.toLowerCase() === to.toLowerCase(),
      );

      var resp = await getBestTokens(allList);
      // console.log(resp, "resprespresprespresp");
      setbest_to_check_trades(resp);
      let inputToken = allList[index2];
      let outputToken = allList[index3];
      if (inputToken && inputToken.address) {
        Object.assign(inputToken, {chainId: bnbSwap().chainId});
        Object.assign(outputToken, {chainId: bnbSwap().chainId});
        var inputCurrency = await listToTokenMapValue(inputToken);
        var outputCurrency = await listToTokenMapValue(outputToken);
        var getPairs = await getAllowedPairs(
          inputCurrency ?? undefined,
          outputCurrency ?? undefined,
          resp ?? undefined,
        );
        // console.log(getPairs, 'getPairsgetPairsgetPairs');
        loadedPairs = getPairs || [];
        setpairs(loadedPairs);
        dispatch(allowedPairs(loadedPairs));
        // dispatch(setPairs({ pairs: getPairs }));
      }
    } catch (err) {
      loadedPairs = [];
    }
    setisPair(true);
    return loadedPairs;
  }

  /********************** */

  // Wallet row for active BNB network (mainnet or testnet chain).
  const walletDetails = async () => {
    if (isBnbSwapNetworkKey(networkName)) {
      setActiveBnbSwapNetwork(networkName);
    }
    const customNetworks = await getCustomNetworks();
    const slice = walletList[selectedWalletIndex] || [];
    const arr = slice.filter(item =>
      walletRowMatchesBnbSwapNetwork(item, networkName, customNetworks),
    );
    const native = arr.find(
      item => !item?.contractAddress || item.contractAddress === '',
    );
    const ordered = native
      ? [native, ...arr.filter(row => row !== native)]
      : arr;
    const active = ordered.length ? ordered : arr;
    const swapAddress = resolveBnbSwapWalletAddress(active, slice);
    swapWalletAddressRef.current = swapAddress;
    setBNBBal(active[0]?.balance);
    setWalletArr(active);
    setInitial(active, swapAddress);
  };

  const filterValue = async event => {
    var value = event;
    setsearchToken(value);
    if (value && value != '') {
      var filteredData = alltokenList.filter(
        data =>
          data.symbol.toLowerCase().includes(value.toLowerCase()) ||
          data.address.toLowerCase().includes(value.toLowerCase()),
      );
      if (filteredData.length == 0) {
        var result = await isAddress(value);
        if (result && result.value) {
          var {tokenName, symbol, decimals} = await getTokenDetail(value);
          if (tokenName && tokenName != '') {
            var newToken = [
              {
                name: tokenName,
                symbol: symbol,
                address: value,
                chainId: bnbSwap().chainId,
                decimals: decimals,
                logoURI: WalletConstants.defaultLogo,
                newtoken: 'yes',
              },
            ];
            setTokenList(newToken);
          } else {
            setTimeout(
              function () {
                setTokenList(alltokenList);
              }.bind(this),
              300,
            );
          }
        } else {
          setTokenList([]);
        }
      } else {
        setTimeout(
          function () {
            setTokenList(filteredData);
          }.bind(this),
          300,
        );
      }
    } else {
      setTimeout(
        function () {
          setTokenList(alltokenList);
        }.bind(this),
        300,
      );
    }
  };

  const setSwapToken = async item => {
    if (item.newtoken != undefined) {
      var newObj = item;
      Object.assign(newObj, {
        useraddress: getSwapWallet(),
        tokenType: 'BEP20',
      });
    }
    setsearchToken('');
    setswapcurrent(item);
    childTokenClick(item, isModalVisible1 == true ? 'from' : 'to');
  };

  /* FxTokenListing */
  async function fetchTokenBalanceForSwap(item) {
    if (!item) {
      return {balance: 0, balanceOf: 0};
    }
    const slice = walletList[selectedWalletIndex] || [];
    const wbnb = bnbSwap().wbnb;
    let row = findWalletRowForSwapToken(item, slice, wbnb);
    if (!row && selectedWallet?.length) {
      row = findWalletRowForSwapToken(item, selectedWallet, wbnb);
    }
    const cached = parseFloat(row?.balance ?? row?.accurateBal ?? 0);
    const tokenDecimals = row?.decimal ?? row?.decimals ?? item.decimals;

    const wallet = getSwapWallet();
    if (!wallet) {
      if (cached > 0) {
        return {balance: cached, balanceOf: row?.accurateBal ?? cached};
      }
      return {balance: 0, balanceOf: 0};
    }

    let {balance, balanceOf} = await getUserBalance(
      item.address,
      item.symbol,
      tokenDecimals,
      wallet,
    );
    const onChain = parseFloat(balance);
    if ((!Number.isFinite(onChain) || onChain <= 0) && cached > 0) {
      balance = cached;
      balanceOf = row?.accurateBal ?? cached;
    }
    return {balance, balanceOf};
  }

  async function setInitial(loginAddr, swapAddress) {
    setinsufficienterror(false);
    setinsufficientliqerror(false);

    if (swapAddress) {
      swapWalletAddressRef.current = swapAddress;
    }
    const customNetworks = await getCustomNetworks();
    const walletRows = loginAddr || [];
    const fullWalletSlice = walletList[selectedWalletIndex] || [];
    const enabledOnChain = fullWalletSlice.filter(
      row =>
        row?.enabledStatus !== false &&
        walletRowMatchesBnbSwapNetwork(row, networkName, customNetworks),
    );

    const allToken = buildBnbSwapTokenList({
      tokenLists: tokenLists || [],
      walletRows: enabledOnChain.length ? enabledOnChain : walletRows,
      activeChainId: bnbSwap().chainId,
      nativeWbnb: bnbSwap().wbnb,
      customNetworks,
    });

    if (allToken && allToken.length > 0) {
      const routes = navigation.getState()?.routes;
      const prevRoute = routes[routes.length - 2];
      var customTokenContract =
        prevRoute.name == 'WalletHistory' &&
        walletDetailsFromRedux &&
        walletDetailsFromRedux.contractAddress
          ? walletDetailsFromRedux.contractAddress
          : '';
      var index = allToken.findIndex(
        val => val.address.toLowerCase() == customTokenContract.toLowerCase(),
      );

      if (index == -1) {
        index = allToken.findIndex(val => val.symbol == 'BNB');
        if (index == -1) {
          index = 0;
        }
      }

      var fromData = {
        name: allToken[index].name,
        symbol: allToken[index].symbol,
        address: allToken[index].address,
        logoURI: allToken[index].logoURI,
        decimals: allToken[index].decimals,
      };

      const toIndex =
        allToken.length > 1 ? (index === 0 ? 1 : index === 1 ? 0 : 1) : 0;
      var toData = {
        name: allToken[toIndex].name,
        symbol: allToken[toIndex].symbol,
        address: allToken[toIndex].address,
        logoURI: allToken[toIndex].logoURI,
        decimals: allToken[toIndex].decimals,
      };

      setTokenList(allToken);
      setalltokenList(allToken);
      setfromValue({...fromValue, ...fromData});
      settoValue({...toValue, ...toData});
      const fromBal = await fetchTokenBalanceForSwap(fromData);
      const toBal = await fetchTokenBalanceForSwap(toData);
      setfrombalance({balance: fromBal.balance, balanceOf: fromBal.balanceOf});
      settobalance({balance: toBal.balance, balanceOf: toBal.balanceOf});
      setTimeout(
        function () {
          setLoader(false);
        }.bind(this),
        1000,
      );
      await loadPairs(fromData.address, toData.address);
    }
    // }
    //getAuth();
  }

  ///////////////////for search tokens----------
  async function isAddress(address) {
    try {
      var result = ethers.utils.isAddress(address);
      var status = result;
      return {
        value: status,
        status: true,
      };
    } catch (err) {
      return {
        value: false,
        status: false,
      };
    }
  }

  async function getuserbnb() {
    const wallet = getSwapWallet();
    if (wallet) {
      var {balance} = await getBnbBalance(wallet);
      setBNBBal(balance);
    }
  }

  //swap interchange
  async function swapChange() {
    setTrack(0);
    setinsufficienterror(false);
    setinsufficientliqerror(false);
    setInsufficienttoken('');
    if (fromValue.address !== '' && toValue.address !== '') {
      setisChange(true);
      var fromD = toValue;
      var toD = fromValue;
      var fromBal = tobalance;
      setfromValue(fromD);
      settoValue(toD);
      setfrombalance(tobalance);
      settobalance(frombalance);
      var value = enterValue;

      if (value && value > 0) {
        setshowswap(false);
        setswaploading(true);
      }

      var id = swapcurrent === 'from' ? 'to' : 'from';
      await loadPairs(fromD.address, toD.address);
      if (value && value > 0) {
        await calculateAmount(
          id,
          value,
          fromD,
          toD,
          'yes',
          slippageValue,
          fromBal,
        );
      }

      setTimeout(
        function () {
          setisChange(false);
        }.bind(this),
        300,
      );
    }
  }

  /////////for input changessssss
  const inputChange = async (text, id) => {
    console.log('inputChange', text, id);
    var id = id;
    var value = text;

    if (!isPair) {
      return;
    }

    var chkdeci = value.toString();
    chkdeci = chkdeci.split('.');
    if (chkdeci.length == 2) {
      if (chkdeci[1].length > 18) {
        value = parseFloat(value).toFixed(fromValue.decimals);
        value = value.toString();
      }
    }
    // console.log(value, id, '++++!!!!!!');

    calculateAmount(
      id,
      value,
      fromValue,
      toValue,
      'no',
      slippageValue,
      frombalance,
      lpReserves,
    );
    setenterValue(value);
  };

  const maxChange = async (text, id) => {
    // console.log(fromValue.symbol, 'fromValue.symbol', fromValue);
    if (fromValue.symbol == 'BNB') {
      setswaploading(true);
      var gasCal = fromWei(await gasCalculation(), 18);
      // console.log('gasCalgasCal', gasCal);
      var val = parseFloat(text) - parseFloat(gasCal);
      if (val / 10 ** 9 > parseFloat(text)) {
        setinsufficienterror(true);
        setInsufficienttoken(fromData.symbol);
        return;
      }
      var gFee = await calculateGas(id, val, fromValue, toValue, slippageValue);
      text = parseFloat(text);
      gFee = gFee && gFee.value ? parseFloat(gFee.value) / 10 ** 9 : 0;
      if (gFee > text) {
        setinsufficienterror(true);
        setInsufficienttoken(fromData.symbol);
        return;
      }

      var text = text - gFee;
      text = text.toFixed(8);

      inputChange(text.toString(), 'from');
    } else {
      inputChange(text.toString(), 'from');
    }
  };

  ///////////////
  async function calculateAmount(
    id,
    value,
    fromData,
    toData,
    interchange,
    slippage,
    fromBal,
  ) {
    setswaploading(true);
    setinsufficienterror(false);
    setinsufficientliqerror(false);
    // console.log(value, 'valuevaluevaluevaluevaluevalue');
    // console.log('calculateAmount');
    let pairList =
      Array.isArray(pairs) && pairs.length > 0 ? pairs : allowList?.pairs || [];
    //console.log("pairspairspairs", pairs);
    setswapcurrent(id);
    var str = value.toString();
    var res = str.charAt(str.length - 1);

    if (id === 'from') {
      setfromValue({
        ...fromData,
        ...{amount: value, showamount: value, value},
      });
    } else if (id === 'to') {
      settoValue({...toData, ...{amount: value, showamount: value, value}});
    }
    if (res !== '.' && parseFloat(value) > 0) {
      try {
      var isExactIn = id === 'from' ? true : false;
      var singleHopOnly = false;
      var typedValue = value.toString();
      const feePer = Number.isFinite(Number(adminFeeData?.feePer))
        ? Number(adminFeeData?.feePer)
        : 0;
      var perCen = 0;
      if (id == 'from') {
        perCen = (parseFloat(typedValue) * feePer) / 100;
        typedValue = typedValue - perCen;
        typedValue = typedValue.toFixed(fromData.decimals);
        typedValue = typedValue.toString();
        setfee(perCen);
      }
      var from = fromData.address;
      var to = toData.address;
      if ((!pairList || pairList.length === 0) && from && to) {
        pairList = (await loadPairs(from, to)) || [];
      }
      const activeTokenList =
        Array.isArray(alltokenList) && alltokenList.length > 0
          ? alltokenList
          : tokenList || [];
      let index = activeTokenList.findIndex(
        val => val.address.toLowerCase() === from.toLowerCase(),
      );
      let index1 = activeTokenList.findIndex(
        val => val.address.toLowerCase() === to.toLowerCase(),
      );
      let inputToken = index >= 0 ? activeTokenList[index] : fromData;
      let outputToken = index1 >= 0 ? activeTokenList[index1] : toData;

      if (!inputToken?.address || !outputToken?.address) {
        setshowswap(false);
        setinsufficientliqerror(true);
        setswaploading(false);
        return;
      }

      Object.assign(inputToken, {chainId: bnbSwap().chainId});
      Object.assign(outputToken, {chainId: bnbSwap().chainId});

      var inputCurrency = await listToTokenMapValue(inputToken);
      var outputCurrency = await listToTokenMapValue(outputToken);
      const parsedAmount = tryParseAmount(
        typedValue,
        (isExactIn ? inputCurrency : outputCurrency) ?? undefined,
      );
      console.log('[SwapQuoteInput]', {
        from,
        to,
        pairCount: pairList?.length || 0,
        isExactIn,
        typedValue,
        parsed: !!parsedAmount,
      });
      if (!parsedAmount) {
        setshowswap(false);
        setinsufficientliqerror(true);
        settoValue({...toData, ...{amount: '', showamount: '', value: ''}});
        setswaploading(false);
        return;
      }
      var trade = null;
      if (isExactIn) {
        trade = await SwapTradeExactIn(
          isExactIn ? parsedAmount : undefined,
          outputCurrency ?? undefined,
          singleHopOnly ?? undefined,
          pairList ?? undefined,
        );
      } else {
        trade = await swapTradeExactOut(
          inputCurrency ?? undefined,
          !isExactIn ? parsedAmount : undefined,
          singleHopOnly ?? undefined,
          pairList ?? undefined,
        );
      }
      console.log('[SwapQuoteTrade]', {
        hasTrade: !!trade,
        pairCount: pairList?.length || 0,
      });

      if (trade) {
        let pairAddr =
          trade.route &&
          trade.route.pairs &&
          trade.route.pairs[0] &&
          trade.route.pairs[0].liquidityToken &&
          trade.route.pairs[0].liquidityToken.address
            ? trade.route.pairs[0].liquidityToken.address
            : '';

        currPair = pairAddr;

        let inputAmount =
          trade && trade.route && trade.inputAmount
            ? id === 'from'
              ? typedValue
              : trade.inputAmount.toSignificant(6)
            : null;
        let outputAmount =
          trade && trade.route && trade.outputAmount
            ? id === 'to'
              ? typedValue
              : trade.outputAmount.toSignificant(6)
            : null;
        var path =
          trade && trade.route && trade.route.path ? trade.route.path : null;

        var priceper = '0';
        var priceperinvert = '0';
        if (trade && trade) {
          try {
            priceper = formatExecutionPrice(trade, true);
            priceperinvert = formatExecutionPrice(trade, false);
          } catch (priceErr) {
            console.log('[SwapQuotePriceError]', priceErr?.message || priceErr);
            priceper = '0';
            priceperinvert = '0';
          }
        }

        var bestpath = [];
        var isRoutes = [];
        if (path) {
          for (var p = 0; p < path.length; p++) {
            bestpath.push(path[p].address);
            isRoutes.push(path[p].symbol);
          }
        } else {
          setshowswap(false);
          setinsufficientliqerror(true);
          setswaploading(false);
          return;
        }

        let priceImpactWithoutFee;
        let realizedLPFee;
        try {
          const breakdown = computeTradePriceBreakdown(trade);
          priceImpactWithoutFee = breakdown?.priceImpactWithoutFee;
          realizedLPFee = breakdown?.realizedLPFee;
        } catch (breakdownErr) {
          console.log(
            '[SwapQuoteBreakdownError]',
            breakdownErr?.message || breakdownErr,
          );
          priceImpactWithoutFee = undefined;
          realizedLPFee = undefined;
        }

        var minReceived = {
          fromAmt: inputAmount ? inputAmount : 0,
          toAmt: outputAmount ? parseFloat(outputAmount) : 0,
          id: isExactIn ? 'from' : 'no',
          slippageValue: slippage,
        };
        // console.log('minReceived+++', minReceived);
        var minVal = await getMinumumReceived(minReceived);
        const priceImpact = priceImpactWithoutFee
          ? priceImpactWithoutFee.toFixed(2)
          : '0';
        const liqutityfee = realizedLPFee
          ? realizedLPFee.toSignificant(6)
          : '0';

        var data = {
          isExactIn: isExactIn,
          from: inputToken,
          to: outputToken,
        };
        var {method, fromField, toField} = await getMethod(data);

        var paths = bestpath && bestpath.length > 0 ? bestpath : [];

        var amount1 = isExactIn
          ? addmultiply(inputAmount, 10 ** fromData.decimals)
          : addmultiply(minVal, 10 ** fromData.decimals);
        amount1 = await convert(amount1);

        var checkDeci = amount1.split('.');
        if (checkDeci.length === 2) {
          amount1 = checkDeci[0];
        }

        var amount2 = !isExactIn
          ? addmultiply(outputAmount, 10 ** toData.decimals)
          : addmultiply(minVal, 10 ** toData.decimals);
        amount2 = await convert(amount2);
        var checkDeci1 = amount2.split('.');
        if (checkDeci1.length === 2) {
          amount2 = checkDeci1[0];
        }

        var fromAmount = id === 'from' ? value : inputAmount;
        if (id == 'to') {
          var cal = (parseFloat(fromAmount) * adminFeeData?.feePer) / 100;
          fromAmount = parseFloat(fromAmount) + parseFloat(cal);
          fromAmount = fromAmount.toString();

          setfee(cal);
        }
        setfromValue({
          ...fromData,
          ...{
            amount: amount1,
            showamount: fromAmount,
            value: id === 'from' ? value : fromAmount,
          },
        });
        settoValue({
          ...toData,
          ...{
            amount: amount2,
            showamount: outputAmount,
            value: id === 'to' ? value : outputAmount,
          },
        });
        setshowswap(true);

        var checkFromBal = parseFloat(frombalance.balanceOf);
        if (interchange === 'yes') {
          checkFromBal = parseFloat(fromBal.balanceOf);
        }

        const fee_amount = (adminFeeData?.feePer * fromValue.showamount) / 100;
        const AmountCheck =
          parseFloat(fromValue.showamount) - parseFloat(fee_amount);

        const checkAmount = !isNaN(AmountCheck) ? AmountCheck : '';

        if (
          parseFloat(amount1) > parseFloat(checkFromBal) ||
          checkAmount > fromData?.balance
        ) {
          setinsufficienterror(true);
          setInsufficienttoken(fromData.symbol);
          return;
        }

        setswapdata({
          priceper: await convert(parseFloat(priceper)),
          priceperinvert: parseFloat(priceperinvert),
          minimumReceived: parseFloat(minVal),
          liquidityFee: parseFloat(liqutityfee),
          priceimpact:
            priceImpact && parseFloat(priceImpact) > 0
              ? parseFloat(priceImpact)
              : 0,
          [fromField]: amount1,
          fromdecimal: fromData.decimals,
          [toField]: amount2,
          todecimal: toData.decimals,
          path: paths,
          method: method,
          id: id,
          fromsymbol: fromData.symbol,
          tosymbol: toData.symbol,
          isRoutes: isRoutes,
          saveFromAmount: fromAmount,
          saveToAmount: outputAmount,
        });

        // console.log(gasVal, 'gasValgasValgasVal');
        if (fromData.address !== '') {
          ValidateAllowance(fromData.address, fromAmount, fromData.symbol);
        }
        setswaploading(false);
      } else {
        if (value !== '') {
          setinsufficientliqerror(true);
        }
        setshowswap(false);
        settoValue({...toData, ...{amount: '', showamount: '', value: ''}});
        setswaploading(false);
      }
      } catch (err) {
        console.log('[SwapQuoteError]', err?.message || err);
        setshowswap(false);
        setinsufficientliqerror(true);
        settoValue({...toData, ...{amount: '', showamount: '', value: ''}});
        setswaploading(false);
      }
    } else if (value === '') {
      resetSwap(fromData, toData);
    }
  }

  async function calculateGas(id, value, fromData, toData, slippage) {
    setswaploading(true);

    let pairList =
      Array.isArray(pairs) && pairs.length > 0 ? pairs : allowList?.pairs || [];

    var str = value.toString();
    var res = str.charAt(str.length - 1);

    if (res !== '.' && parseFloat(value) > 0) {
      var isExactIn = id === 'from' ? true : false;
      var singleHopOnly = false;
      var typedValue = value.toString();

      var from = fromData.address;
      var to = toData.address;
      if ((!pairList || pairList.length === 0) && from && to) {
        pairList = (await loadPairs(from, to)) || [];
      }
      let index = alltokenList.findIndex(
        val => val.address.toLowerCase() === from.toLowerCase(),
      );
      let index1 = alltokenList.findIndex(
        val => val.address.toLowerCase() === to.toLowerCase(),
      );
      let inputToken = alltokenList[index];
      let outputToken = alltokenList[index1];

      Object.assign(inputToken, {chainId: bnbSwap().chainId});
      Object.assign(outputToken, {chainId: bnbSwap().chainId});

      var inputCurrency = await listToTokenMapValue(inputToken);
      var outputCurrency = await listToTokenMapValue(outputToken);
      const parsedAmount = tryParseAmount(
        typedValue,
        (isExactIn ? inputCurrency : outputCurrency) ?? undefined,
      );
      var trade = null;
      // console.log('calculateAmount2');
      if (isExactIn) {
        trade = await SwapTradeExactIn(
          isExactIn ? parsedAmount : undefined,
          outputCurrency ?? undefined,
          singleHopOnly ?? undefined,
          pairList ?? undefined,
        );
      } else {
        trade = await swapTradeExactOut(
          inputCurrency ?? undefined,
          !isExactIn ? parsedAmount : undefined,
          singleHopOnly ?? undefined,
          pairList ?? undefined,
        );
      }

      if (trade) {
        let pairAddr =
          trade.route &&
          trade.route.pairs &&
          trade.route.pairs[0] &&
          trade.route.pairs[0].liquidityToken &&
          trade.route.pairs[0].liquidityToken.address
            ? trade.route.pairs[0].liquidityToken.address
            : '';

        //setcurrentPair(pairAddr);
        currPair = pairAddr;

        let inputAmount =
          trade && trade.route && trade.inputAmount
            ? id === 'from'
              ? typedValue
              : trade.inputAmount.toSignificant(6)
            : null;
        let outputAmount =
          trade && trade.route && trade.outputAmount
            ? id === 'to'
              ? typedValue
              : trade.outputAmount.toSignificant(6)
            : null;
        var path =
          trade && trade.route && trade.route.path ? trade.route.path : null;
        // console.log(inputAmount, 'inputAmountinputAmount');
        var priceper = '0';
        var priceperinvert = '0';
        if (trade && trade) {
          priceper = formatExecutionPrice(trade, true);
          priceperinvert = formatExecutionPrice(trade, false);
        }

        var bestpath = [];
        var isRoutes = [];
        if (path) {
          for (var p = 0; p < path.length; p++) {
            bestpath.push(path[p].address);
            isRoutes.push(path[p].symbol);
          }
        } else {
          return;
        }

        const {priceImpactWithoutFee, realizedLPFee} =
          computeTradePriceBreakdown(trade);

        var minReceived = {
          fromAmt: inputAmount ? inputAmount : 0,
          toAmt: outputAmount ? parseFloat(outputAmount) : 0,
          id: isExactIn ? 'from' : 'no',
          slippageValue: slippage,
        };
        // console.log('minReceived+++', minReceived);
        var minVal = await getMinumumReceived(minReceived);
        const priceImpact = priceImpactWithoutFee
          ? priceImpactWithoutFee.toFixed(2)
          : '0';
        const liqutityfee = realizedLPFee
          ? realizedLPFee.toSignificant(6)
          : '0';

        var data = {
          isExactIn: isExactIn,
          from: inputToken,
          to: outputToken,
        };
        var {method, fromField, toField} = await getMethod(data);

        var paths = bestpath && bestpath.length > 0 ? bestpath : [];

        var amount1 = isExactIn
          ? addmultiply(inputAmount, 10 ** fromData.decimals)
          : addmultiply(minVal, 10 ** fromData.decimals);
        amount1 = await convert(amount1);

        var checkDeci = amount1.split('.');
        if (checkDeci.length === 2) {
          amount1 = checkDeci[0];
        }

        var amount2 = !isExactIn
          ? addmultiply(outputAmount, 10 ** toData.decimals)
          : addmultiply(minVal, 10 ** toData.decimals);
        amount2 = await convert(amount2);
        var checkDeci1 = amount2.split('.');
        if (checkDeci1.length === 2) {
          amount2 = checkDeci1[0];
        }

        var fromAmount = id === 'from' ? value : inputAmount;
        if (id == 'to') {
          var cal = (parseFloat(fromAmount) * adminFeeData?.feePer) / 100;
          fromAmount = parseFloat(fromAmount) + parseFloat(cal);
          fromAmount = fromAmount.toString();
          // console.log(fromAmount, cal, '>>>>>>>>>>>');
          setfee(cal);
        }
        //var toAmount = outputAmount;
        //console.log("5555555555555555");

        setshowswap(true);

        let obj = {
          priceper: await convert(parseFloat(priceper)),
          priceperinvert: parseFloat(priceperinvert),
          minimumReceived: parseFloat(minVal),
          liquidityFee: parseFloat(liqutityfee),
          priceimpact:
            priceImpact && parseFloat(priceImpact) > 0
              ? parseFloat(priceImpact)
              : 0,
          [fromField]: amount1,
          fromdecimal: fromData.decimals,
          [toField]: amount2,
          todecimal: toData.decimals,
          path: paths,
          method: method,
          id: id,
          fromsymbol: fromData.symbol,
          tosymbol: toData.symbol,
          isRoutes: isRoutes,
          saveFromAmount: fromAmount,
          saveToAmount: outputAmount,
        };
        let gasVal = await getEstimateGasSwap(obj, walletArr, frombalance);
        // console.log(gasVal, 'gasValgasValgasVal');

        return gasVal;
      } else {
        return 0;
      }
    } else if (value === '') {
      return 0;
    }
  }

  function resetSwap(fromData, toData) {
    setswapdata({
      priceper: 0,
      priceperinvert: 0,
      minimumReceived: 0,
      liquidityFee: 0,
      priceimpact: 0,
      fromamount: 0,
      fromdecimal: 0,
      toamount: 0,
      todecimal: 0,
      path: [],
      method: '',
      isRoutes: [],
    });
    setfromValue({...fromData, ...{amount: '', showamount: '', value: ''}});
    settoValue({...toData, ...{amount: '', showamount: '', value: ''}});
    setswaploading(false);
  }

  async function ValidateAllowance(address, amounts0, symbol) {
    var value1 = await allowance(address);
    setcheckallowance(false);
    if (parseFloat(value1.value) < parseFloat(amounts0) && symbol != 'BNB') {
      setcheckallowance(true);
      setshowswap(false);
    } else {
      setshowswap(true);
    }
  }

  //check allowance for token for next process-------->
  async function allowance(contractAddr) {
    try {
      const provider = new ethers.JsonRpcProvider(
        bnbSwap().rpc,
        {chainId: bnbSwap().chainId, name: 'bnb'},
        {staticNetwork: true},
      );
      var abi = BEP20;
      var owner = getSwapWallet();
      var contract = new ethers.Contract(contractAddr, abi, provider);
      var result = await contract.allowance(owner, bnbSwap().router);
      var bal =
        typeof result === 'bigint' ? result.toString() : String(result);
      return {
        value: bal,
        status: true,
      };
    } catch (err) {
      return {
        value: '',
        status: false,
      };
    }
  }

  async function approveToken() {
    setLoader(true);
    var {balance} = await fetchTokenBalanceForSwap(fromValue);

    try {
      var amt = parseFloat(fromValue.amount) / 1e18;
      if (balance >= amt) {
        setapprovebtn(true);
        var {status, msg} = await approveSwap(
          fromValue.address,
          bnbSwap().router,
        );
        console.log('resultresultresult', status, msg);

        if (status) {
          setshowswap(true);
          setcheckallowance(false);
          Toast.show('Successfully Approved');
        } else {
          Toast.show(msg);
        }
        setapprovebtn(false);
        setLoader(false);
      } else {
        setapprovebtn(false);
        Toast.show('Insufficient Balance');
        setLoader(false);
      }
    } catch (err) {
      console.log(err, 'err000000000');
      setapprovebtn(false);
      setLoader(false);
    }
  }

  async function approveSwap(contractAddr, router) {
    try {
      const provider = new ethers.JsonRpcProvider(
        bnbSwap().rpc,
        {chainId: bnbSwap().chainId, name: 'bnb'},
        {staticNetwork: true},
      );
      var abi = BEP20;
      let privateKey = walletArr.length != 0 && walletArr[0].privKey;
      let myWalletAddress = getSwapWallet();
      let checkedPrivateKeyVal = privateKey.substring(0, 2);
      let privateKeyVal;
      if (checkedPrivateKeyVal == '0x') {
        privateKeyVal = privateKey;
      } else {
        privateKeyVal = '0x' + privateKey;
      }

      const contract = new ethers.Contract(contractAddr, abi, provider);
      let wallet = new ethers.Wallet(privateKeyVal, provider);
      let contractWithSigner = contract.connect(wallet);
      var approveAmt = 10000000000 * 10 ** 18;
      var amt = await convert(approveAmt);
      let result1 = await contractWithSigner.approve(router, amt);

      return {
        value: result1,
        status: true,
        msg: '',
      };
    } catch (err) {
      console.log('errerrerrwwwwwwwwww', err);
      var errMsg = err.toString();
      let position = errMsg?.search('insufficient');
      var msg = 'Approve failed';
      if (position >= 0) {
        msg = 'Insufficient Gas Fee';
      }
      return {
        value: {},
        status: false,
        msg,
      };
    }
  }

  async function showSwapModal() {
    //check to current price update
    setModalVisible(true);
    await calculateAmount(
      swapcurrent,
      enterValue,
      fromValue,
      toValue,
      'no',
      slippageValue,
      frombalance,
      lpReserves,
    );
  }

  //slippage, deadline modal popup
  async function childSettingClick() {
    setModalVisible3(false);
    setLoader(true);
    setslippageValue(percentageval);

    await calculateAmount(
      swapcurrent,
      enterValue,
      fromValue,
      toValue,
      'no',
      percentageval,
    );
    setLoader(false);
  }

  //token selection in modal popup
  async function childTokenClick(item, currentTab) {
    settokenChange(true);
    setisPair(false);
    if (currentTab == 'from') {
      setModalVisible1(false);
    } else if (currentTab == 'to') {
      setModalVisible2(false);
    }
    //setshowChart(false);
    if (currentTab == 'from' && item && item.address != '') {
      setfromValue({...fromValue, ...item});
      if (fromValue.showamount > 0) {
        setshowswap(false);
      }
      setTokenList(alltokenList);
      var detailsLP = await getLPDetails(item, toValue);
      setlpReserves(detailsLP);

      await loadPairs(item.address, toValue.address);

      if (fromValue.showamount > 0) {
        calculateAmount(
          'from',
          fromValue.showamount,
          item,
          toValue,
          'no',
          slippageValue,
          frombalance,
          detailsLP,
        );
      }
      setFromDetails(item);
    } else if (item && item.address != '') {
      if (toValue.showamount > 0) {
        setshowswap(false);
      }
      settoValue({...toValue, ...item});
      setToDetails(item);
      setTokenList(alltokenList);
      var detailsLP = await getLPDetails(fromValue, item);
      setlpReserves(detailsLP);
      await loadPairs(fromValue.address, item.address);
      if (toValue.showamount > 0) {
        calculateAmount(
          'to',
          toValue.showamount,
          fromValue,
          item,
          'no',
          slippageValue,
          frombalance,
          detailsLP,
        );
      }
    }
    settokenChange(false);
  }
  async function setFromDetails(item) {
    const {balance, balanceOf} = await fetchTokenBalanceForSwap(item);
    setfrombalance({balance, balanceOf});
  }

  async function setToDetails(item) {
    const {balance, balanceOf} = await fetchTokenBalanceForSwap(item);
    settobalance({balance, balanceOf});
  }

  //submit swap in modalpopup
  async function confirmSupply() {
    setModalVisible(false);
    await calculateAmount(
      swapcurrent,
      enterValue,
      fromValue,
      toValue,
      'no',
      slippageValue,
    );
    return true;
  }

  //trigger swap contract
  async function proceedSwap() {
    try {
      await confirmSupply();
      setLoader(true);

      var resp = await swapping(swapdata, walletArr, frombalance);
      await sleep(1000);
      setLoader(false);
      if (resp?.status) {
        await sucessTransaction(resp);
        await adminFeeTransfer();
      } else {
        let errorMsg = resp && resp.error ? resp.error.toString() : '';
        // console.log('errorMsg', errorMsg);
        let position = errorMsg?.search('insufficient');
        if (position >= 0) {
          Alert.alert('Alert', 'Insufficient Gas Fee', [
            {
              text: 'OK',
              onPress: () => {
                setLoader(false);
              },
            },
          ]);
        } else if (
          errorMsg?.toString()?.includes('INSUFFICIENT_OUTPUT_AMOUNT')
        ) {
          Alert.alert(
            'Alert',
            'Failed to Swap. Try to increase slippage value',
            [
              {
                text: 'OK',
                onPress: () => {
                  setLoader(false);
                },
              },
            ],
          );
        } else {
          Alert.alert('Alert', 'Try again.', [
            {
              text: 'OK',
              onPress: () => {
                setLoader(false);
              },
            },
          ]);
        }
      }
    } catch (err) {
      console.log('catch err', err);
      setLoader(false);
      let errorMsg = err ? err?.toString() : '';
      let position = errorMsg?.search('insufficient');
      if (position >= 0) {
        alert('Insufficient Gas Fee');
      } else {
        alert('Please try again');
      }
    }
  }
  // console.log(walletArr[0]?.walletaddress, 'walletArr[0]?.contractAddress');

  const adminFeeTransfer = async () => {
    let amount = await convert(fee);

    let params = {
      toAddress: adminFeeData?.adminAddress,
      fromAddress: fromValue?.address,
      amount: amount?.toString(),
      privKey: walletArr[0]?.privKey,
      tokenType: walletArr[0]?.tokenType,
      contractAddress: fromValue?.symbol == 'BNB' ? '' : fromValue?.address,
      decimal: !isEmpty(walletArr[0]?.decimal)
        ? walletArr[0]?.decimal
        : fromValue?.decimals,
      currencyName: !isEmpty(walletArr[0]?.currencyName)
        ? walletArr[0]?.currencyName
        : fromValue?.currencyName,
      evmType: walletArr[0]?.evmType,
      balance: walletArr[0]?.accurateBal,
      walletAddress: walletArr[0]?.walletaddress,
      fromDecimal: fromValue?.decimals,
    };
    console.log('adminFeeTransfer params', params);

    // return;
    const {hash, status, msg, explorerURL} = await transferCrypto(
      params,
      walletArr[0],
    );

    console.log('adminfee hash', hash, 'status', status, 'msg', msg);
    await saveTransaction(hash, msg);
  };

  const saveTransaction = async (hash, message) => {
    let amount = await convert(fromValue?.showamount);
    try {
      let params = {
        currencyaddress: fromValue?.address,
        address: !isEmpty(walletArr[0]?.walletaddress)
          ? walletArr[0]?.walletaddress
          : fromValue?.address,
        symbol: fromValue?.symbol,
        hash: hash,
        amount: amount?.toString(),
        commissionfee: fee?.toString(),
        chainId: bnbSwap().chainId,
        message: message,
      };

      const {status} = await SaveCommissionApi(params);
    } catch (e) {
      console.log(e, 'err on saveTransaction swap');
    }
  };

  //after swap
  async function sucessTransaction(resp) {
    setenterValue(0);
    setinsufficienterror(false);
    setinsufficientliqerror(false);
    setTimeout(function () {
      loadPairs(fromValue.address, toValue.address);
    }, 2000);
    setfromValue({...fromValue, ...{amount: '', showamount: ''}});
    settoValue({...toValue, ...{amount: '', showamount: ''}});

    const wallet = getSwapWallet();
    if (wallet) {
      var {fromBalanceOf, fromBalance, toBalanceOf, toBalance} =
        await swapBalances(fromValue, toValue, wallet);
      setfrombalance({balance: fromBalance, balanceOf: fromBalanceOf});
      settobalance({balance: toBalance, balanceOf: toBalanceOf});
    }

    setTimeout(function () {
      getuserbnb();
    }, 5000);
    setNoteModel(prevState => ({
      ...prevState,
      ['visible']: true,
      ['content']: t('swapScreen.swapDoneSuccess'),
      ['hash']: resp?.value?.transactionHash,
    }));
    return true;
  }

  const btnClick1 = () => {
    setButton1(true);
    setButton2(false);
    setButton3(false);
    setPercentageval('0.1');
  };
  const btnClick2 = () => {
    setButton1(false);
    setButton2(true);
    setButton3(false);
    setPercentageval('0.5');
  };
  const btnClick3 = () => {
    setButton1(false);
    setButton2(false);
    setButton3(true);
    setPercentageval('1');
  };

  function getPricempact(swapdata) {
    var amt = 0;
    if (
      swapdata &&
      swapdata.minimumReceived &&
      parseFloat(swapdata.minimumReceived) > 0
    ) {
      amt =
        swapdata && swapdata.priceimpact && parseFloat(swapdata.priceimpact) > 0
          ? parseFloat(swapdata.priceimpact)
          : '<0.01';
    }

    return amt;
  }
  // apicall

  useEffect(() => {
    calculateFiat();
  }, [fromValue.showamount, toValue.showamount]);

  useEffect(() => {
    console.log('[SwapUIState]', {
      fromAmount: fromValue?.amount,
      toAmount: toValue?.amount,
      showswap,
      checkallowance,
      insufficientliqerror,
      insufficienterror,
      priceimpact: swapdata?.priceimpact,
    });
  }, [
    fromValue?.amount,
    toValue?.amount,
    showswap,
    checkallowance,
    insufficientliqerror,
    insufficienterror,
    swapdata?.priceimpact,
  ]);

  const calculateFiat = () => {
    const fromVal = (
      parseFloat(fromValue?.showamount) * fiatValue?.fromFiat
    ).toFixed(6);
    const toVal = (parseFloat(toValue?.showamount) * fiatValue?.toFiat).toFixed(
      6,
    );
    setFiatValue(prevState => ({
      ...prevState,
      ['enterFrom']: !isEmpty(fromValue?.showamount) ? fromVal : 0,
      ['enterTo']: !isEmpty(fromValue?.showamount) ? toVal : 0,
    }));
  };

  return (
    <View style={{flex: 1, backgroundColor: theme.background}}>
      <AppLoader loading={loader} />
      <KeyboardAwareScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor={Colors.PRIMARY}
            onRefresh={() => {
              walletDetails();
            }}
          />
        }>
        <View style={{flex: 1}}>
          {/* Swap Container */}
          <View
            style={{
              borderRadius: 15,
              backgroundColor: theme.SwapCardColor,
              marginHorizontal: 15,
              padding: 15,
            }}>
            {/* Top view */}
            <View style={{}}>
              {/* Balance / Tyoe */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                <Text
                  style={{
                    fontFamily: Fonts.Regular,
                    fontSize: 16,
                    color: theme.text,
                  }}>
                  {t('swapScreen.pay')}
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                  <View style={{}}>
                    {console.log(frombalance.balance, 'frombalance.balance')}
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        alignSelf: 'flex-start',
                      }}>
                      <Text
                        style={{
                          marginHorizontal: 5,
                          fontFamily: Fonts.HRegular,
                          fontSize: 14,
                          color: theme.greenText,
                        }}>
                        {t('swapScreen.balance')}
                      </Text>

                      {isPair ? (
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                          }}>
                          {console.log(fromValue, 'fromValue')}
                          <Text
                            style={{
                              fontFamily: Fonts.HBold,
                              fontSize: 14,
                              color: theme.text,
                            }}>
                            {frombalance.balance > 0
                              ? fromValue?.symbol == 'BNB'
                                ? parseFloat(frombalance.balance)?.toFixed(4)
                                : parseFloat(frombalance.balance)?.toFixed(6)
                              : 0}{' '}
                          </Text>
                          <View style={{width: 5}} />
                          <Text
                            style={{
                              fontFamily: Fonts.Medium,
                              fontSize: 14,
                              color: theme.text,
                            }}>
                            {fromValue.symbol == ''
                              ? t('swapScreen.selectToken')
                              : fromValue.symbol}
                          </Text>
                        </View>
                      ) : (
                        <ActivityIndicator color={Colors.PRIMARY} />
                      )}
                    </View>
                  </View>
                </View>
              </View>
              {/* Select / AmountField */}
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderRadius: 15,
                  paddingHorizontal: 8,
                  paddingVertical: 10,
                  width: '100%',
                  backgroundColor: theme?.background, //theme?.background,
                  // borderColor: theme?.primaryLight,
                  // borderWidth: ,
                }}>
                <TouchableOpacity
                  onPress={() => {
                    refRBSheet.current.open();
                    setModalVisible1(true);
                    setModalVisible2(false);
                  }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    borderRadius: 10,
                    padding: 5,
                    // backgroundColor: 'green',

                    height: 50,
                    width: '50%',
                    justifyContent: 'space-between',
                    backgroundColor: theme.SwapCardColor, //  '#6f6ece', //
                  }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}>
                    {fromValue.logoURI || fromValue.logoURI != '' ? (
                      CurrencyImages(fromValue.logoURI, 'BEP20')
                    ) : (
                      <View />
                    )}

                    <Text
                      style={{
                        marginHorizontal: 5,
                        fontFamily: Fonts.Bold,
                        fontSize: 14,
                        color: theme.text,
                      }}>
                      {fromValue.symbol == '' ? t('swapScreen.selectToken') : fromValue.symbol}
                    </Text>
                  </View>

                  <Icon
                    type={AppIcons.Entypo}
                    name={'chevron-small-down'}
                    size={25}
                    color={theme?.text}
                    style={{
                      alignSelf: 'center',
                    }}
                  />
                </TouchableOpacity>

                <View
                  style={{
                    width: '50%',
                    // flexDirection: 'row-reverse',
                    // justifyContent: 'space-between',
                    // backgroundColor: 'blue',
                  }}>
                  <TextInput
                    style={{
                      width: '100%',
                      color: theme.text,
                      fontSize: 18,
                      fontFamily: Fonts.Bold,
                      textAlign: 'right',
                      // backgroundColor: 'red',
                    }}
                    ref={inputEl01}
                    selectionColor={theme.text}
                    placeholderTextColor={theme.text}
                    keyboardType="decimal-pad"
                    value={
                      typeof fromValue.showamount == 'string'
                        ? fromValue.showamount
                        : fromValue.showamount == 0
                        ? fromValue.showamount
                        : parseFloat(
                            fromValue.showamount
                              .toString()
                              .match(/^-?\d+(?:\.\d{0,8})?/)[0],
                          )
                    }
                    maxLength={percentDecimailRetrict == true ? 8 :18}
                    onChangeText={text => {
                      inputChange(text, 'from');
                    }}
                    editable={isChange || tokenChange ? false : true}
                  />
                  {/* {!isEmpty(fiatValue?.enterFrom) &&
                    !isNaN(fiatValue?.enterFrom) && (
                      <Text
                        style={{
                          color: theme.text,
                          fontFamily: Fonts.Bold,
                          fontSize: 12,
                          marginTop: 2,
                          alignSelf: 'flex-end',
                        }}>
                        ${fiatValue?.enterFrom}
                      </Text>
                    )} */}
                </View>
              </View>
            </View>
            {/* Swap Button */}
            <View
              style={{
                width: '100%',
                justifyContent: 'center',
                alignItems: 'center',
                marginVertical: 10,
              }}>
              {isChange == true ? (
                <TouchableOpacity style={{}}>
                  <Image
                    source={
                      theme?.theme == 'dark'
                        ? Images?.Dark_SwapIMG
                        : Images?.SwapIMG
                    }
                    style={{height: 60, width: 60, resizeMode: 'contain'}}
                  />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={() => swapChange()} style={{}}>
                  <Image
                    source={
                      theme?.theme == 'dark'
                        ? Images?.Dark_SwapIMG
                        : Images?.SwapIMG
                    }
                    style={{
                      height: 60,
                      width: 60,
                      resizeMode: 'contain',
                    }}
                  />
                  {/* <Images.SwapChange /> */}
                </TouchableOpacity>
              )}
            </View>
            {/* bottom view */}
            <View style={{}}>
              {/* Balance / Tyoe */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                <Text
                  style={{
                    fontFamily: Fonts.Regular,
                    fontSize: 16,
                    color: theme.text,
                  }}>
                  {t('swapScreen.receive')}
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                  <Text
                    style={{
                      marginHorizontal: 5,
                      fontFamily: Fonts.HRegular,
                      fontSize: 14,
                      color: theme.greenText,
                    }}>
                    {t('swapScreen.balance')}
                  </Text>
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <Text
                      style={{
                        fontFamily: Fonts.HBold,
                        fontSize: 14,
                        color: theme.text,
                      }}>
                      {tobalance.balance > 0
                        ? toValue?.symbol == 'BNB'
                          ? parseFloat(tobalance?.balance)?.toFixed(4)
                          : parseFloat(tobalance?.balance)?.toFixed(6)
                        : 0}{' '}
                    </Text>
                    <View style={{width: 5}} />
                    <Text
                      style={{
                        fontFamily: Fonts.Medium,
                        fontSize: 14,
                        color: theme.text,
                      }}>
                      {toValue.symbol == undefined || toValue.symbol == ''
                        ? t('swapScreen.selectToken')
                        : toValue.symbol}
                    </Text>
                  </View>
                </View>
              </View>
              {/* Select / AmountField */}
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderRadius: 15,
                  paddingHorizontal: 8,
                  paddingVertical: 10,
                  backgroundColor: theme?.background,
                  // borderColor: theme?.primaryLight,
                  // borderWidth: 0.5,
                }}>
                <TouchableOpacity
                  onPress={() => {
                    refRBSheet2.current.open();
                    setModalVisible1(false);
                    setModalVisible2(true);
                  }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderRadius: 10,
                    padding: 5,
                    height: 50,
                    width: '50%',
                    backgroundColor: theme.SwapCardColor, // '#6f6ece', //
                  }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}>
                    {toValue.logoURI != '' || toValue.logoURI != undefined ? (
                      CurrencyImages(toValue.logoURI, 'BEP20')
                    ) : (
                      <View />
                    )}

                    <Text
                      style={{
                        marginHorizontal: 5,
                        fontFamily: Fonts.Bold,
                        fontSize: 14,
                        color: theme.text,
                      }}>
                      {toValue.symbol == undefined || toValue.symbol == ''
                        ? t('swapScreen.selectToken')
                        : toValue.symbol}
                    </Text>
                  </View>

                  <Icon
                    type={AppIcons.Entypo}
                    name={'chevron-small-down'}
                    size={25}
                    color={theme?.text}
                    style={{
                      alignSelf: 'center',
                    }}
                  />
                </TouchableOpacity>
                <View
                  style={{
                    width: '50%',
                    // backgroundColor: 'red',
                    // flexDirection: 'row-reverse',
                    // justifyContent: 'space-between',
                    // backgroundColor: 'blue',
                  }}>
                  <TextInput
                    style={{
                      width: '100%',
                      color: theme.text,
                      fontSize: 18,
                      fontFamily: Fonts.Bold,
                      textAlign: 'right',
                      // backgroundColor: 'blue',
                    }}
                    ref={inputEl02}
                    selectionColor={theme.text}
                    placeholderTextColor={theme.text}
                    keyboardType="decimal-pad"
                    value={
                      typeof toValue.showamount == 'string'
                        ? toValue.showamount
                        : toValue.showamount == 0
                        ? toValue.showamount
                        : parseFloat(
                            toValue.showamount
                              .toString()
                              .match(/^-?\d+(?:\.\d{0,8})?/)[0],
                          )
                    }
                    maxLength={percentDecimailRetrict == true ? 8 :18}
                    onChangeText={text => {
                      inputChange(text, 'to');
                    }}
                    editable={isChange || tokenChange ? false : true}
                  />
                  {/* {!isEmpty(fiatValue?.enterFrom) &&
                    !isNaN(fiatValue?.enterFrom) && (
                      <Text
                        style={{
                          color: theme.text,
                          fontFamily: Fonts.semiBold,
                          fontSize: 10,
                          marginTop: 2,
                          alignSelf: 'flex-end',
                        }}>
                        ${fiatValue?.enterFrom}
                      </Text>
                    )} */}
                </View>
              </View>
            </View>
          </View>
          {/* Click to Calculate (%) */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              alignSelf: 'center',
              marginTop: 10,
            }}>
            <TouchableOpacity
              onPress={() => {
                inputChange(
                  frombalance.balance > 0
                    ? (parseFloat(frombalance.balance) * 0.25).toString()
                    : 0,
                  'from',
                );
                setPercentDecimailRetrict(true);
              }}
              style={{
                borderRadius: 5,
                paddingHorizontal: 10,
                paddingVertical: 3,
                marginHorizontal: 5,
                backgroundColor: theme.primary,
              }}>
              <Text
                style={{
                  color: Colors.WHITE,
                  fontFamily: Fonts.semiBold,
                  fontSize: 12,
                }}>
                25%
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                inputChange(
                  frombalance.balance > 0
                    ? (parseFloat(frombalance.balance) / 2).toString()
                    : 0,
                  'from',
                );
                setPercentDecimailRetrict(true);
              }}
              style={{
                borderRadius: 5,
                paddingHorizontal: 10,
                paddingVertical: 3,
                marginHorizontal: 5,
                backgroundColor: theme.primary,
              }}>
              <Text
                style={{
                  color: Colors.WHITE,
                  fontFamily: Fonts.semiBold,
                  fontSize: 12,
                }}>
                50%
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                 inputChange(
                  frombalance.balance > 0
                    ? (parseFloat(frombalance.balance) * 0.75).toString()
                    : 0,
                  'from',
                )
                setPercentDecimailRetrict(true)
              }
               
              }
              style={{
                borderRadius: 5,
                paddingHorizontal: 10,
                paddingVertical: 3,
                marginHorizontal: 5,
                backgroundColor: theme.primary,
              }}>
              <Text
                style={{
                  color: Colors.WHITE,
                  fontFamily: Fonts.semiBold,
                  fontSize: 12,
                }}>
                75%
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                const maxBal = parseFloat(frombalance?.balance);

                // inputChange(maxBal > 0 ? maxBal?.toString() : 0, 'from');
                maxChange(maxBal > 0 ? maxBal?.toString() : 0, 'from');
              }}
              style={{
                borderRadius: 5,
                paddingHorizontal: 10,
                paddingVertical: 3,
                marginHorizontal: 5,
                backgroundColor: theme.primary,
              }}>
              <Text
                style={{
                  color: Colors.WHITE,
                  fontFamily: Fonts.semiBold,
                  fontSize: 12,
                }}>
                100%
              </Text>
            </TouchableOpacity>
          </View>
          {/* Details */}
          <View style={styles.card2}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Text style={styles.txt2}>
                  {swapcurrent == 'from' ? t('swapScreen.minimumReceived') : t('swapScreen.maximumSold')}
                </Text>

                <Icon
                  type={AppIcons.AntDesign}
                  name={'questioncircle'}
                  size={15}
                  color={theme?.greenText}
                  style={{
                    alignSelf: 'center',
                    marginHorizontal: 5,
                  }}
                  onPress={() => {
                    setNoteModel(prevState => ({
                      ...prevState,
                      ['visible']: true,
                      ['content']: t('swapScreen.notePriceRevert'),
                    }));
                  }}
                />
              </View>

              <Text style={styles.txt3}>
                {swapdata &&
                swapdata.minimumReceived &&
                parseFloat(swapdata.minimumReceived) > 0
                  ? parseFloat(swapdata.minimumReceived).toFixed(4)
                  : 0}
              </Text>
            </View>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '2%',
              }}>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Text style={styles.txt2}>{t('swapScreen.slippageTolerance')}</Text>
                <Icon
                  type={AppIcons.AntDesign}
                  name={'questioncircle'}
                  size={15}
                  color={theme?.greenText}
                  style={{
                    alignSelf: 'center',
                    marginHorizontal: 5,
                  }}
                  onPress={() => {
                    setNoteModel(prevState => ({
                      ...prevState,
                      ['visible']: true,
                      ['content']: t('swapScreen.noteSlippage'),
                    }));
                  }}
                />
              </View>
              <Text style={styles.txt3}>{slippageValue}%</Text>
            </View>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '2%',
              }}>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Text style={styles.txt2}>{t('swapScreen.liquidityProviderFee')}</Text>

                <Icon
                  type={AppIcons.AntDesign}
                  name={'questioncircle'}
                  size={15}
                  color={theme?.greenText}
                  style={{
                    alignSelf: 'center',
                    marginHorizontal: 5,
                  }}
                  onPress={() => {
                    setNoteModel(prevState => ({
                      ...prevState,
                      ['visible']: true,
                      ['content']: t('swapScreen.noteLiquidityFee'),
                    }));
                  }}
                />
              </View>

              <Text style={styles.txt3}>
                {swapdata &&
                swapdata.liquidityFee &&
                parseFloat(swapdata.liquidityFee) > 0
                  ? parseFloat(swapdata.liquidityFee).toFixed(4)
                  : 0}
              </Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '2%',
              }}>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Text style={styles.txt2}>{t('swapScreen.priceImpact')}</Text>
                <Icon
                  type={AppIcons.AntDesign}
                  name={'questioncircle'}
                  color={theme?.greenText}
                  style={{
                    alignSelf: 'center',
                    marginHorizontal: 5,
                  }}
                  size={15}
                  onPress={() => {
                    setNoteModel(prevState => ({
                      ...prevState,
                      ['visible']: true,
                      ['content']: t('swapScreen.notePriceImpact'),
                    }));
                  }}
                />
              </View>

              <Text style={styles.txt3}>{getPricempact(swapdata)}</Text>
            </View>
            <View style={{marginTop: 5}} />
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Text style={styles.txt2}>{t('swapScreen.adminFee')}</Text>

                <Icon
                  type={AppIcons.AntDesign}
                  name={'questioncircle'}
                  size={15}
                  color={theme?.greenText}
                  style={{
                    alignSelf: 'center',
                    marginHorizontal: 5,
                  }}
                  onPress={() => {
                    // setNoteModel(prevState => ({
                    //   ...prevState,
                    //   ['visible']: true,
                    //   ['content']:
                    //     'Your transaction will revert if there is a large, unfavorable price movement before it is confirmed',
                    // }));
                  }}
                />
              </View>
              <Text style={styles.txt3}>
                {!isEmpty(adminFeeData?.feePer)
                  ? adminFeeData?.feePer + '%'
                  : '0%'}
              </Text>
            </View>
            <View style={{marginTop: 5}} />
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Text style={styles.txt2}>{t('swapScreen.adminFeeAmount')}</Text>

                <Icon
                  type={AppIcons.AntDesign}
                  name={'questioncircle'}
                  size={15}
                  color={theme?.greenText}
                  style={{
                    alignSelf: 'center',
                    marginHorizontal: 5,
                  }}
                  onPress={() => {
                    // setNoteModel(prevState => ({
                    //   ...prevState,
                    //   ['visible']: true,
                    //   ['content']:
                    //     'Your transaction will revert if there is a large, unfavorable price movement before it is confirmed',
                    // }));
                  }}
                />
              </View>

              <Text style={styles.txt3}>
                {parseFloat(
                  (adminFeeData?.feePer * fromValue?.showamount) / 100,
                )?.toFixed(8)}
              </Text>
            </View>
          </View>
          {/* Final Text */}
          {/* <Text
            style={{
              flex: 1,
              marginHorizontal: 25,
              marginTop: 20,
              fontFamily: Fonts.Medium,
              fontSize: 14,
              color: theme?.text, // Colors.GREY,
            }}>
            Please note that due to changes in the exchange rate, there may be a
            slight difference between the amount you actually receive and the
            estimate on it.
          </Text> */}
          {/* Button */}
          <View>
            {insufficientliqerror ? (
              <View style={styles.warncard}>
                <Text style={styles.warntxt}>
                  {t('swapScreen.insufficientLiquidity')}
                </Text>
              </View>
            ) : fromValue.amount == '' ||
              fromValue.amount == undefined ||
              toValue.amount == '' ||
              toValue.amount == undefined ? (
              <>
                <View />
              </>
            ) : insufficienterror ? (
              <View style={styles.warncard}>
                {/* Insufficienttoken */}
                <Text style={styles.warntxt}>
                  {t('swapScreen.insufficientBalanceAlt', {token: Insufficienttoken})}
                </Text>
              </View>
            ) : swapdata.priceimpact > 15 && loader == false ? (
              <>
                <View style={styles.warncard}>
                  <Text style={styles.warntxt}>{t('swapScreen.priceImpactTooHigh')}</Text>
                </View>
              </>
            ) : checkallowance == true ? (
              <>
                {loader == false && approvebtn == false && (
                  <>
                    <View style={{marginTop: 10}} />
                    <LinearGradient
                      start={{x: 0.1, y: 0.5}}
                      end={{x: 1, y: 0.5}}
                      colors={['#FDE3A6', '#2DE193']}
                      style={{
                        height: 45,
                        width: '50%',
                        marginHorizontal: 15,
                        alignSelf: 'center',
                        borderRadius: 25,
                        justifyContent: 'center',
                      }}>
                      <TouchableOpacity
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          alignSelf: 'center',
                        }}
                        onPress={() => approveToken()}>
                        <Text
                          style={{
                            fontFamily: Fonts.Bold,
                            fontSize: 14,
                            color: Colors?.BLACK, // Colors.GREY,
                            textAlign: 'center',
                          }}>
                          {fromValue.symbol != undefined &&
                            'Enable ' + fromValue.symbol}
                        </Text>

                        <Image
                          source={Images?.Back}
                          style={{
                            height: 12,
                            width: 12,
                            resizeMode: 'contain',
                            transform: [{rotate: '180deg'}],
                          }}
                        />
                      </TouchableOpacity>
                    </LinearGradient>
                  </>
                )}
              </>
            ) : loader == false &&
              showswap == true &&
              swapdata.priceimpact <= 15 ? (
              <>
                <TouchableOpacity onPress={() => showSwapModal()}>
                  <Image
                    source={Images?.SwapBTN}
                    style={{
                      height: 45,
                      width: '25%',
                      resizeMode: 'contain',
                      alignSelf: 'center',
                      marginVertical: 20,
                    }}
                  />
                </TouchableOpacity>
              </>
            ) : (
              <View />
            )}
          </View>
          <View style={{marginBottom: 60}}></View>
        </View>
      </KeyboardAwareScrollView>

      <RBSheet
        ref={refRBSheet}
        closeOnDragDown={true}
        closeOnPressMask={true}
        animationType="fade"
        customStyles={{
          container: {
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            height: '80%',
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
              color: theme.text,
            }}>
            {t('swapScreen.pay')}
          </Text>
          <KeyboardAwareScrollView>
            <Searchbar
              style={{
                backgroundColor:
                  theme.theme == 'dark'
                    ? theme.SwapCardColor
                    : theme.cardBackground,
                borderWidth: 0.5,
                borderColor: Colors.GREY,
                alignSelf: 'flex-start',
                borderRadius: 10,
                fontSize: 14,
                elevation: 0,
                marginHorizontal: 20,
                height: 45,
                marginTop: 10,
              }}
              iconColor={Colors.GREY}
              placeholderTextColor={Colors.GREY}
              inputStyle={{
                color: theme.text,
                fontSize: 14,
                fontFamily: Fonts.Medium,
              }}
              selectionColor={theme.text}
              placeholder={t('swapScreen.searchTokens')}
              onChangeText={event => filterValue(event)}
              value={searchToken}
            />

            <View>
              <View style={{marginBottom: 100}}>
                <FlatList
                  data={tokenList}
                  renderItem={({item, index}) => (
                    <View>
                      {tokenList.length != 0 && (
                        <>
                          {toValue.symbol != item.symbol && (
                            <TouchableOpacity
                              onPress={() => {
                                setSwapToken(item);
                                refRBSheet.current.close();
                              }}
                              style={{
                                backgroundColor:
                                  theme.theme == 'dark'
                                    ? theme.SwapCardColor
                                    : theme.cardBackground,
                                elevation: 5,
                                shadowColor: Colors.GREY,
                                shadowOffset: {width: 0, height: 2},
                                borderRadius: 5,
                                marginBottom: 10,
                                flexDirection: 'row',
                                alignItems: 'center',
                                paddingHorizontal: 10,
                                paddingVertical: 8,
                                marginHorizontal: 20,
                                marginTop: 10,
                              }}>
                              <View
                                style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                }}>
                                {CurrencyImages(item?.logoURI, 'BEP20')}
                                <Text
                                  style={{
                                    color: theme.text,
                                    fontSize: 16,
                                    marginStart: 30,
                                    textAlign: 'center',
                                    fontFamily: Fonts.semiBold,
                                  }}>
                                  {item.symbol}
                                </Text>
                              </View>
                            </TouchableOpacity>
                          )}
                        </>
                      )}
                    </View>
                  )}
                  keyExtractor={(item, index) => index}
                />
              </View>
            </View>
          </KeyboardAwareScrollView>
        </View>
      </RBSheet>
      <RBSheet
        ref={refRBSheet2}
        closeOnDragDown={true}
        closeOnPressMask={true}
        animationType="fade"
        customStyles={{
          container: {
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            height: '80%',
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
              color: theme.text,
            }}>
            {t('swapScreen.receive')}
          </Text>
          <KeyboardAwareScrollView>
            <Searchbar
              style={{
                backgroundColor:
                  theme.theme == 'dark'
                    ? theme.SwapCardColor
                    : theme.cardBackground,
                borderWidth: 0.5,
                borderColor: theme?.text, // Colors.GREY,
                alignSelf: 'flex-start',
                borderRadius: 10,
                fontSize: 14,
                elevation: 0,
                marginHorizontal: 20,
                height: 45,
                marginTop: 10,
              }}
              iconColor={Colors.GREY}
              placeholderTextColor={Colors.GREY}
              inputStyle={{
                color: theme.text,
                fontSize: 14,
                fontFamily: Fonts.Medium,
              }}
              selectionColor={theme.text}
              placeholder={t('swapScreen.searchTokens')}
              onChangeText={event => filterValue(event)}
              value={searchToken}
            />
            <View>
              <View style={{marginBottom: 100}}>
                <FlatList
                  data={tokenList}
                  renderItem={({item, index}) => (
                    <View>
                      {tokenList.length != 0 && (
                        <>
                          {fromValue.symbol != item.symbol && (
                            <TouchableOpacity
                              onPress={() => {
                                setSwapToken(item);
                                refRBSheet2.current.close();
                              }}
                              style={{
                                backgroundColor:
                                  theme.theme == 'dark'
                                    ? theme.SwapCardColor
                                    : theme.cardBackground,
                                elevation: 5,
                                shadowColor: Colors.GREY,
                                shadowOffset: {width: 0, height: 2},
                                borderRadius: 5,
                                marginBottom: 10,
                                flexDirection: 'row',
                                alignItems: 'center',
                                paddingHorizontal: 10,
                                paddingVertical: 8,
                                marginHorizontal: 20,
                                marginTop: 10,
                              }}>
                              <View
                                style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                }}>
                                {CurrencyImages(item.logoURI, 'BEP20')}
                                <Text
                                  style={{
                                    color: theme.text,
                                    fontSize: 16,
                                    marginStart: 30,
                                    textAlign: 'center',
                                    fontFamily: Fonts.semiBold,
                                  }}>
                                  {item.symbol}
                                </Text>
                              </View>
                            </TouchableOpacity>
                          )}
                        </>
                      )}
                    </View>
                  )}
                  keyExtractor={(item, index) => index}
                />
              </View>
            </View>
          </KeyboardAwareScrollView>
        </View>
      </RBSheet>
      {isModalVisible == true ? (
        <Modal
          isVisible={isModalVisible}
          animationType="slide"
          animationInTiming={600}
          animationOutTiming={500}
          onRequestClose={() => {
            setModalVisible(false);
          }}
          backdropPressToClose={true}>
          <View
            style={{
              height: 'auto',
              backgroundColor: theme.background,
              borderWidth: 1,
              borderColor: Colors.primaryLight,
              borderRadius: 10,
              paddingVertical: 20,
            }}>
            <ScrollView>
              <View>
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
                    {t('swapScreen.confirmSwap')}
                  </Text>

                  <Icon
                    type={AppIcons.FontAwesome}
                    name={'close'}
                    color={theme.text}
                    style={{alignSelf: 'center'}}
                    size={25}
                    onPress={() => {
                      setModalVisible(false);
                    }}
                  />
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginHorizontal: 20,
                    marginTop: '8%',
                  }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}>
                    {fromValue?.logoURI != '' || fromValue?.logoURI != undefined
                      ? CurrencyImages(fromValue?.logoURI, 'BEP20')
                      : ''}

                    <Text style={[styles.modeltxt1, {marginStart: 10}]}>
                      {fromValue.showamount}
                    </Text>
                  </View>
                  <Text style={styles.modeltxt1}>{fromValue.symbol}</Text>
                </View>
                <View
                  style={{
                    marginTop: '5%',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginHorizontal: 20,
                  }}>
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    {CurrencyImages(toValue.logoURI, 'BEP20')}
                    <Text style={[styles.modeltxt1, {marginStart: 5}]}>
                      {toValue.showamount}
                    </Text>
                  </View>
                  <Text style={styles.modeltxt1}>{toValue.symbol}</Text>
                </View>
                {swapcurrent == 'from' && (
                  <Text
                    style={[
                      styles.modeltxt2,
                      {
                        textAlign: 'center',
                        marginTop: '7%',
                        marginHorizontal: 10,
                      },
                    ]}>
                    {t('swapScreen.outputEstimated', {
                      amount: swapdata.minimumReceived,
                      symbol: toValue.symbol,
                    })}
                  </Text>
                )}
                {swapcurrent == 'to' && (
                  <Text
                    style={[
                      styles.modeltxt2,
                      {
                        textAlign: 'center',
                        marginTop: '7%',
                        marginHorizontal: 10,
                      },
                    ]}>
                    {t('swapScreen.inputEstimated', {
                      amount: swapdata.minimumReceived,
                      symbol: fromValue.symbol,
                    })}
                  </Text>
                )}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginHorizontal: 20,
                    marginTop: '5%',
                  }}>
                  <Text style={styles.modeltxt2}>{t('swapScreen.priceColon')}</Text>
                  <Text style={styles.txt1}>
                    {swapdata &&
                    swapdata.priceper &&
                    parseFloat(swapdata.priceper) > 0
                      ? swapdata.priceper
                      : 0}{' '}
                    {fromValue.symbol} / {toValue.symbol}
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginHorizontal: 20,
                    marginTop: '3%',
                  }}>
                  <View style={{flexDirection: 'row'}}>
                    <Text style={styles.modeltxt2}>
                      {swapcurrent == 'from'
                        ? t('swapScreen.minimumReceivedColon')
                        : t('swapScreen.maximumSoldColon')}
                    </Text>
                  </View>
                  <Text style={styles.txt1}>
                    {swapdata && swapdata.minimumReceived
                      ? swapdata.minimumReceived > 10000
                        ? swapdata.minimumReceived.toFixed(2)
                        : swapdata.minimumReceived.toFixed(
                            4 -
                              Math.floor(
                                Math.log(swapdata.minimumReceived) /
                                  Math.log(10),
                              ),
                          )
                      : ''}
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginHorizontal: 20,
                    marginTop: '3%',
                  }}>
                  <Text style={styles.modeltxt2}>{t('swapScreen.priceImpactColon')}</Text>
                  <Text style={styles.txt1}>{getPricempact(swapdata)}</Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginHorizontal: 20,
                    marginTop: '3%',
                  }}>
                  <View style={{flexDirection: 'row'}}>
                    <Text style={styles.modeltxt2}>{t('swapScreen.liquidityProviderFee')}</Text>
                    <Text style={styles.modeltxt2} onPress={() => {}}>
                      :
                    </Text>
                  </View>
                  <Text style={styles.txt1}>
                    {swapdata &&
                    swapdata.liquidityFee &&
                    parseFloat(swapdata.liquidityFee) > 0
                      ? parseFloat(swapdata.liquidityFee).toFixed(4)
                      : 0}{' '}
                    {fromValue.symbol}
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginHorizontal: 20,
                    marginTop: '3%',
                  }}>
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <Text style={styles.modeltxt2}>{t('swapScreen.adminFeeAmount')}</Text>
                  </View>

                  <Text style={styles.txt1}>
                    {parseFloat(
                      (adminFeeData?.feePer * fromValue?.showamount) / 100,
                    )?.toFixed(8)}
                  </Text>
                </View>
                <View>
                  {loader == false ? (
                    <AppButton
                      onPress={() => proceedSwap()}
                      width={'90%'}
                      height={45}
                      borderRadius={25}
                      marginBottom={5}
                      marginTop={20}
                      alignSelf={'center'}
                      elevation={5}
                      fontSize={14}
                      backgroundColor={theme.primary}
                      fontColor={Colors.WHITE}
                      fontWeight={'bold'}
                      value={t('swapScreen.confirmSwap')}
                    />
                  ) : (
                    <AppButton
                      disabled
                      width={'90%'}
                      height={45}
                      borderRadius={25}
                      marginBottom={5}
                      marginTop={20}
                      alignSelf={'center'}
                      elevation={5}
                      fontSize={14}
                      fontColor={Colors.BLACK}
                      fontWeight={'bold'}
                      value={t('swapScreen.confirmSwap')}
                    />
                  )}
                </View>
              </View>
            </ScrollView>
          </View>
        </Modal>
      ) : null}
      {isModalVisible3 == true ? (
        <Modal
          isVisible={isModalVisible3}
          animationIn="bounce"
          animationInTiming={600}
          animationOutTiming={500}
          onRequestClose={() => {
            setModalVisible3(false);
            setMinutes(minutes);
          }}
          backdropPressToClose={true}>
          <View
            style={{
              height: 'auto',
              backgroundColor: theme.background,
              borderRadius: 10,
              paddingHorizontal: 15,
              paddingVertical: 15,
            }}>
            <KeyboardAwareScrollView showsVerticalScrollIndicator={false}>
              <View>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: 5,
                  }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontFamily: Fonts.Bold,
                      color: theme.text,
                    }}>
                    Settings
                  </Text>

                  <Icon
                    type={AppIcons.FontAwesome}
                    name={'close'}
                    color={theme.text}
                    style={{alignSelf: 'center'}}
                    size={25}
                    onPress={() => {
                      setModalVisible3(false);
                      setMinutes(minutes);
                    }}
                  />
                </View>
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: Fonts.semiBold,
                    marginTop: 10,
                    color: theme.text,
                  }}>
                  {t('swapScreen.slippageTolerance')}
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-evenly',
                    marginTop: 10,
                  }}>
                  <TouchableOpacity
                    onPress={() => btnClick1()}
                    style={button1 == true ? styles.btn2 : styles.btn1}>
                    <Text
                      style={
                        button1 == true
                          ? {
                              fontSize: 12,
                              color: Colors.WHITE,
                              marginStart: 5,
                              fontFamily: Fonts.semiBold,
                            }
                          : styles.txt2
                      }>
                      0.1%
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => btnClick2()}
                    style={button2 == true ? styles.btn2 : styles.btn1}>
                    <Text
                      style={
                        button2 == true
                          ? {
                              fontSize: 12,
                              color: Colors.WHITE,
                              marginStart: 5,
                              fontFamily: Fonts.semiBold,
                            }
                          : styles.txt2
                      }>
                      0.5%
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => btnClick3()}
                    style={button3 == true ? styles.btn2 : styles.btn1}>
                    <Text
                      style={
                        button3 == true
                          ? {
                              fontSize: 12,
                              color: Colors.WHITE,
                              marginStart: 5,
                              fontFamily: Fonts.semiBold,
                            }
                          : styles.txt2
                      }>
                      1%
                    </Text>
                  </TouchableOpacity>
                </View>
                <View style={{marginTop: 10}}>
                  <AppInput
                    width={'100%'}
                    backgroundColor={theme.background}
                    keyboardType="decimal-pad"
                    fontColor={theme.text}
                    fontSize={12}
                    placeholder={'0.00'}
                    placeholderTextColor={Colors.GREY}
                    borderWidth={0}
                    borderRadius={8}
                    height={45}
                    ref={inputEl}
                    alignSelf={'center'}
                    value={percentageval}
                    onChangeText={text => {
                      if (text <= 49) {
                        setPercentageval(text);
                      } else {
                        Toast.show('Max Value Reached');
                      }
                    }}
                  />
                </View>
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: Fonts.semiBold,
                    marginTop: 5,
                    color: theme.text,
                  }}>
                  Transaction time
                </Text>

                <View style={{marginTop: 5}}>
                  <AppInput
                    width={'100%'}
                    backgroundColor={theme.background}
                    keyboardType={'number-pad'}
                    fontColor={theme.text}
                    fontSize={12}
                    placeholder={'Minutes'}
                    placeholderTextColor={Colors.GREY}
                    borderWidth={0}
                    borderRadius={8}
                    height={45}
                    ref={inputEl2}
                    alignSelf={'center'}
                    value={minutes}
                    onChangeText={text => {
                      if (text != '' && text == 0) {
                        setMinutes(5);
                      } else {
                        setMinutes(text);
                      }
                    }}
                  />
                </View>

                <AppButton
                  onPress={() => childSettingClick()}
                  width={'100%'}
                  height={45}
                  borderRadius={25}
                  marginBottom={5}
                  marginTop={20}
                  alignSelf={'center'}
                  elevation={5}
                  fontSize={14}
                  backgroundColor={theme.primary}
                  fontColor={Colors.WHITE}
                  fontWeight={'bold'}
                  value={'SUBMIT'}
                />
              </View>
            </KeyboardAwareScrollView>
          </View>
        </Modal>
      ) : null}
      {isnoteModel.visible == true ? (
        <Modal
          isVisible={isnoteModel.visible}
          animationIn="bounce"
          animationInTiming={600}
          animationOutTiming={500}
          onBackdropPress={() => {
            setNoteModel(prevState => ({
              ...prevState,
              ['visible']: false,
              ['content']: '',
              ['hash']: '',
            }));
          }}
          onRequestClose={() => {
            setNoteModel(prevState => ({
              ...prevState,
              ['visible']: false,
              ['content']: '',
              ['hash']: '',
            }));
          }}
          backdropPressToClose={true}>
          <View
            style={{
              height: 'auto',
              backgroundColor: theme.background,
              borderRadius: 10,
              paddingHorizontal: 15,
              paddingVertical: 15,
            }}>
            {/* <ScrollView> */}
            <View style={{alignItems: 'center'}}>
              {!isEmpty(isnoteModel?.hash) && (
                <Icon
                  type={AppIcons.AntDesign}
                  name={'checkcircle'}
                  color={Colors.GREEN}
                  size={35}
                  style={{marginTop: 5}}
                />
              )}

              <Text
                style={
                  !isEmpty(isnoteModel?.hash)
                    ? {
                        fontFamily: Fonts.semiBold,
                        color: theme.text,
                        fontSize: 16,
                        marginTop: 20,
                      }
                    : styles.txt3
                }>
                {isnoteModel?.content}
              </Text>
              {!isEmpty(isnoteModel?.hash) && (
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate('WalletHistoryWebView', {
                      url: 'https://bscscan.com/tx/' + isnoteModel?.hash,
                    });
                  }}>
                  <Text
                    style={{
                      fontFamily: Fonts.Medium,
                      color: theme?.text, // Colors.GREY,
                      fontSize: 14,
                      marginTop: 20,
                      textDecorationColor: Colors.PRIMARY,
                      textDecorationLine: 'underline',
                    }}>
                    {isnoteModel?.hash?.slice(0, 10) +
                      '...' +
                      isnoteModel?.hash?.slice(50, 66)}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            {/* </ScrollView> */}
          </View>
        </Modal>
      ) : null}
    </View>
  );
};
const myStyle = theme =>
  StyleSheet.create({
    card: {
      paddingHorizontal: 10,
      marginHorizontal: 10,
      paddingVertical: 3,
      borderRadius: 10,
      borderColor: 'grey',
      backgroundColor: theme.background,
      marginTop: '2%',
    },
    card2: {
      borderRadius: 10,
      backgroundColor: theme.background,
      marginTop: 20,
      marginHorizontal: 20,
      paddingHorizontal: 10,
      paddingVertical: 10,
      elevation: 5,
      shadowColor: Colors.GREY,
      shadowOffset: {width: 0, height: 2},
    },
    txt1: {
      color: theme.text,
      fontFamily: Fonts.Bold,
    },
    txt2: {
      fontSize: 12,
      color: theme?.greenText,
      fontFamily: Fonts.Regular,
    },
    txt3: {
      fontSize: 12,
      color: theme.text,
      marginStart: 5,
      fontFamily: Fonts.Bold,
    },
    max: {
      fontSize: 12,
      color: Colors.PRIMARY,
      fontFamily: Fonts.Bold,
    },
    button: {
      backgroundColor: theme.background,
      marginHorizontal: 40,
      borderRadius: 5,
      paddingVertical: 15,
      paddingHorizontal: 10,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      marginTop: '7%',
      borderColor: 'grey',
    },
    btntxt: {
      fontSize: 16,
      color: 'grey',
      marginStart: 5,
      fontFamily: Fonts.Bold,
    },
    approvebtn: {
      backgroundColor: theme.primary,
      paddingHorizontal: 10,
      paddingVertical: 10,
    },
    warncard: {
      backgroundColor: theme.background,
      paddingVertical: 20,
      paddingHorizontal: 10,
      marginTop: '5%',
      marginHorizontal: 30,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    warntxt: {
      color: 'red',
      fontSize: 12,
      fontFamily: Fonts.Bold,
    },
    modeltxt1: {
      color: theme.text,
      fontSize: 12,
      fontFamily: Fonts.Bold,
    },
    modeltxt2: {
      color: Colors.GREY,
      fontFamily: Fonts.Bold,
      fontSize: 12,
    },
    btn1: {
      paddingHorizontal: 20,
      paddingVertical: 10,
      backgroundColor: theme.background,
      borderRadius: 5,
      marginBottom: 5,
    },
    btn2: {
      paddingHorizontal: 20,
      paddingVertical: 10,
      backgroundColor: Colors.PRIMARY,
      borderWidth: 1,
      borderColor: Colors.WHITE,
      borderRadius: 5,
      marginBottom: 5,
    },
    submitbtn: {
      backgroundColor: Colors.PRIMARYLIGHT,
      paddingHorizontal: 10,
      paddingVertical: 16,
      marginHorizontal: 60,
      alignItems: 'center',
      borderRadius: 8,
      marginTop: '7%',
    },
  });
export default Swap;
