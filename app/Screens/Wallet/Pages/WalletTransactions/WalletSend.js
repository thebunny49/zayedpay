import React, {useContext, useEffect, useState, useMemo} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

import {Colors} from '../../../../Global/Theme/Colors';
import themeContext from '../../../../Global/Theme/themeContext';
import Clipboard from '@react-native-clipboard/clipboard';
import {useSelector, useDispatch} from 'react-redux';
import {addTransactionData} from '../../../../Redux/Actions/transactionAction';
import {sendData} from '../../../../Redux/Actions/walletSendAction';
import {useFocusEffect} from '@react-navigation/native';
import {addScanDetails} from '../../../../Redux/Actions/scanDetailsAction';
import {transferValidate} from './transferValid';
import AntDesign from 'react-native-vector-icons/AntDesign';
import isEmpty from '../../../../Global/Helper/isEmpty';
import AppMainHeader from '../../../../Global/Components/AppMainHeader';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import AppButton from '../../../../Global/Components/AppButton';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import {getAdminFeeApi} from '../../../../api/Actions';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {convert} from '../../../../Global/Helper/convert';
import {getMaxGasFee} from '../../../../BlockChainActions/EVMActions';
import {BigNumber} from '@ethersproject/bignumber';
import {CurrencyImages} from '../../../../assets/Images/CurrencyImages';
import {parseTokenFiatPrice} from '../../../../Global/Helper/walletBalanceFetch';

const INPUT_BG = '#F3F5F9';

const BALANCE_DISPLAY_DECIMALS = 4;

const getSpendableBalanceNumber = walletItem => {
  const raw =
    walletItem?.accurateBal !== undefined &&
    walletItem?.accurateBal !== null &&
    walletItem?.accurateBal !== ''
      ? walletItem.accurateBal
      : walletItem?.balance;
  const num = parseFloat(raw);
  return Number.isFinite(num) ? num : 0;
};

/** Prefer accurateBal; show at most 4 decimal places. */
const formatBalanceDisplay = walletItem => {
  const num = getSpendableBalanceNumber(walletItem);
  if (!Number.isFinite(num) || num === 0) {
    return '0';
  }
  const fixed = num.toFixed(BALANCE_DISPLAY_DECIMALS);
  return fixed.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
};

const WalletSend = props => {
  //theme config
  const theme = useContext(themeContext);
  //redux
  const dispatch = useDispatch();
  const setTransactionData = item => dispatch(addTransactionData(item));
  const setScanDetails = item => dispatch(addScanDetails(item));
  const setSendData = item => dispatch(sendData(item));
  const addressBookAddress = props?.route?.params?.walletaddress;

  const walletDetailsFromRedux = useSelector(
    state => state.walletDetailReducer.currencyList,
  );
  const scanDetailFromRedux = useSelector(
    state => state.scanDataReducer.scanData,
  );
  const defaultCurrencyRedux = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );

  const passcodeValue = useSelector(state => state.passcodeReducer.passcode);
  const [toAddress, setToaddress] = useState('');
  const [toAddressErr, setToaddressErr] = useState(false);
  const [adminFeeDetails, setAdminFeeDetails] = useState({
    feePer: '',
    adminAddress: '',
    chainId: '',
  });

  const [amount, setAmount] = useState('');
  const [amountErr, setAmountErr] = useState(false);
  const [fiatAmount, setFiatAmount] = useState(0);
  const [fiatStatus, setFiatStatus] = useState(false);
  const [convertSymbol, setConvertSymbol] = useState('');
  const [displaySymbol, setDisplaySymbol] = useState('');

  const [selectedCurrency, setCurrency] = useState('');

  const fetchCopiedText = async () => {
    const text = await Clipboard.getString();
    setToaddress(text);
  };

  useEffect(() => {
    setScanDetails('');
  }, []);

  useEffect(() => {
    if (!isEmpty(addressBookAddress)) {
      setToaddress(addressBookAddress);
    }
  }, [addressBookAddress]);

  useEffect(() => {
    getAdminFee();
  }, [walletDetailsFromRedux]);

  useEffect(() => {
    if (toAddress.length == 0) {
      setToaddressErr(false);
    }
    if (amount.length == 0) {
      setAmountErr(false);
    }
  }, [toAddress, amount]);

  var QRcodeAddress = scanDetailFromRedux;

  useFocusEffect(
    React.useCallback(() => {
      // Add Event Listener for hardwareBackPress
      if (!isEmpty(defaultCurrencyRedux)) {
        getDefaultCurrency();
      }

      if (QRcodeAddress != 'Noaddress') {
        if (QRcodeAddress.length == 51) {
          var covert = QRcodeAddress.replace('ethereum:', '');
          setToaddress(covert);
        } else {
          setToaddress(QRcodeAddress);
        }
      }
      return () => {
        // Once the Screen gets blur Remove Event Listener
      };
    }, [QRcodeAddress, defaultCurrencyRedux]),
  );

  useFocusEffect(
    React.useCallback(() => {
      // Add Event Listener for hardwareBackPress
      setAmount('');

      setFiatStatus(false);

      return () => {
        // Once the Screen gets blur Remove Event Listener
      };
    }, []),
  );

  const getAdminFee = async () => {
    var chainId;
    if (walletDetailsFromRedux?.tokenType == 'BEP20') chainId = 56;
    else if (walletDetailsFromRedux?.tokenType == 'ERC20') chainId = 1;
    else if (walletDetailsFromRedux?.tokenType == 'BTC') chainId = 2;
    else if (walletDetailsFromRedux?.tokenType == 'TRC20') chainId = 79;
    const {data, status} = await getAdminFeeApi(chainId);
    console.log(data, 'data for getAdminFee');
    setAdminFeeDetails({
      feePer: data?.fee,
      adminAddress: data?.address,
      chainId: chainId,
    });
  };

  function minInvestCalculation(percentage, minimumamount) {
    // let cal = percentage / minimumamount;
    let cal = minimumamount * percentage;
    let cal1 = cal / 100;
    cal1 = convert(cal1);
    // console.log(cal1, 'cal1cal1cal1cal1cal1cal1');
    return cal1;
  }
  let minimumInvest = minInvestCalculation(adminFeeDetails?.feePer, 0.00001);
  //addressValidate api
  const addressValidateApi = async () => {
    if (walletDetailsFromRedux.tokenType == 'BTC') {
      setTransactionData({
        toAddress: toAddress,
        amount: amount,
        adminAddress: adminFeeDetails?.adminAddress,
        item: walletDetailsFromRedux,
        fee: adminFeeDetails?.feePer,
      });

      if (passcodeValue?.length == 6) {
        props.navigation.navigate('EnterPasscodeForSend');
      } else {
        props.navigation.navigate('ConfirmTransfer');
      }
    } else {
      console.log('************');
      let sendAmt = parseFloat(amount);
      let fee_amount = (parseFloat(adminFeeDetails?.feePer) / 100) * sendAmt;
      // console.log(fee_amount, 'fee_amount');

      // var num2 = sendAmt;
      // var num1 = parseFloat(walletDetailsFromRedux.accurateBal);
      // const difference = num2 - num1;
      // const percentage = (difference / num1) * 100;

      // console.log(percentage, 'percentagepercentagepercentage', num2, num1);

      if (sendAmt == parseFloat(walletDetailsFromRedux.accurateBal)) {
        //for max
        fee_amount =
          (parseFloat(adminFeeDetails?.feePer) / 100) *
          parseFloat(walletDetailsFromRedux.accurateBal);

        fee_amount = await convert(fee_amount);

        sendAmt = parseFloat(walletDetailsFromRedux.accurateBal) - fee_amount;
        sendAmt = Math.abs(parseFloat(sendAmt));
        console.log(sendAmt, 'sendAmt+++');
      } else {
        //for user entered
        sendAmt = sendAmt - fee_amount;
        console.log('****899999999');
      }

      sendAmt = await convert(sendAmt);
      fee_amount = await convert(fee_amount);
      console.log(sendAmt, 'sendAmt', fee_amount, 'feeeAmount');
      //return;
      const {isValid} = await transferValidate(
        sendAmt?.toString().match(/^-?\d+(?:\.\d{0,8})?/)[0],
        walletDetailsFromRedux.accurateBal,
        walletDetailsFromRedux.walletaddress,
        toAddress,
        walletDetailsFromRedux.tokenType,
        fee_amount?.toString().match(/^-?\d+(?:\.\d{0,8})?/)[0],
      );
      if (isValid) {
        setTransactionData({
          toAddress: toAddress,
          amount: sendAmt?.toString().match(/^-?\d+(?:\.\d{0,8})?/)[0],
          item: walletDetailsFromRedux,
          fee_amount: fee_amount?.toString().match(/^-?\d+(?:\.\d{0,8})?/)[0],
          adminAddress: adminFeeDetails?.adminAddress,
          chainId: adminFeeDetails?.chainId,
          fee: adminFeeDetails?.feePer,
        });

        if (passcodeValue?.length == 6) {
          props.navigation.navigate('EnterPasscodeForSend');
        } else {
          props.navigation.navigate('ConfirmTransfer');
        }
      }
    }
  };

  useEffect(() => {
    calculateFiatAmount();
  }, [amount]);

  const calculateFiatAmount = () => {
    if (displaySymbol != walletDetailsFromRedux.currencySymbol) {
      const val = (parseFloat(amount) * walletDetailsFromRedux.fiatVal).toFixed(
        10,
      );
      setFiatAmount(val);
      if (fiatStatus == true) {
        setSendData(val);
      } else {
        setSendData(amount);
      }
    } else {
      const val = (parseFloat(amount) / walletDetailsFromRedux.fiatVal).toFixed(
        10,
      );
      setFiatAmount(val);
      if (fiatStatus == true) {
        setSendData(val);
      } else {
        setSendData(amount);
      }
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      setConvertSymbol(walletDetailsFromRedux.currencySymbol);
      setDisplaySymbol(selectedCurrency);
      return () => {};
    }, [selectedCurrency]),
  );

  const getDefaultCurrency = () => {
    setCurrency(defaultCurrencyRedux?.Code);
  };

  const style = useMemo(() => createStyles(theme), [theme]);

  const symbol = walletDetailsFromRedux?.currencySymbol || '';
  const displayBalance = formatBalanceDisplay(walletDetailsFromRedux);
  const spendableBalance = getSpendableBalanceNumber(walletDetailsFromRedux);
  const unitPrice = parseTokenFiatPrice(walletDetailsFromRedux?.fiatVal);

  const approxText = useMemo(() => {
    if (unitPrice <= 0 || fiatAmount === 'NaN' || isEmpty(amount)) {
      return '≈ 0.00';
    }
    if (fiatStatus) {
      const crypto = parseFloat(fiatAmount || 0);
      return `≈ ${Number.isFinite(crypto) ? crypto.toFixed(6) : '0.00'} ${symbol}`;
    }
    const fiat = parseFloat(fiatAmount || 0);
    const code = defaultCurrencyRedux?.Code || '$';
    return `≈ ${code}${Number.isFinite(fiat) ? fiat.toFixed(2) : '0.00'}`;
  }, [
    amount,
    fiatAmount,
    fiatStatus,
    symbol,
    unitPrice,
    defaultCurrencyRedux?.Code,
  ]);

  const canContinue =
    spendableBalance > 0 &&
    toAddress.length > 0 &&
    amount.length > 0 &&
    (walletDetailsFromRedux?.currencySymbol === 'BTC'
      ? parseFloat(amount) >= minimumInvest
      : true);

  const continueLabel =
    spendableBalance <= 0
      ? `${symbol} Balance is low`
      : walletDetailsFromRedux?.currencySymbol === 'BTC' &&
        toAddress.length > 0 &&
        amount.length > 0 &&
        parseFloat(amount) < minimumInvest
      ? `${symbol} minimum amount ${minimumInvest}`
      : 'Continue';

  async function maxAmount(amt) {
    if (
      walletDetailsFromRedux?.currencySymbol == 'BNB' ||
      walletDetailsFromRedux?.currencySymbol == 'ETH'
    ) {
      let sendAmt = parseFloat(amt);
      let fee_amount = (parseFloat(adminFeeDetails?.feePer) / 100) * sendAmt;

      let params = {
        toAddress: toAddress,
        fromAddress: walletDetailsFromRedux?.walletaddress,
        amount: sendAmt - fee_amount,
        privKey: walletDetailsFromRedux?.privKey,
        tokenType: walletDetailsFromRedux?.tokenType,
        evmType: walletDetailsFromRedux?.evmType,
      };
      console.log(params, 'params====');

      var {gasLimit, gasPrice} = await getMaxGasFee(params);

      const userGasPice = BigNumber.from(gasPrice);
      const userGasLimit = BigNumber.from(gasLimit);
      var userGasFee = userGasPice.mul(userGasLimit);
      userGasFee = parseInt(userGasFee?._hex);

      console.log(gasLimit, 'gasLimirt+++', gasPrice, 'gasPrice++');

      let params1 = {
        toAddress: toAddress,
        fromAddress: walletDetailsFromRedux?.walletaddress,
        amount: fee_amount,
        privKey: walletDetailsFromRedux?.privKey,
        tokenType: walletDetailsFromRedux?.tokenType,
        evmType: walletDetailsFromRedux?.evmType,
      };
      //console.log(params1, 'params1..........');
      var {gasLimit, gasPrice} = await getMaxGasFee(params1);
      const adminGasPice = BigNumber.from(gasPrice);
      const adminGasLimit = BigNumber.from(gasLimit);
      var adminGasFee = adminGasLimit.mul(adminGasPice);
      adminGasFee = parseInt(adminGasFee?._hex);

      var totalGas = (adminGasFee + userGasFee) / 10 ** 18;
      console.log(totalGas, 'totalGas++');
      if (walletDetailsFromRedux?.currencySymbol == 'BNB') {
        totalGas = totalGas + 0.0001;
      } else {
        totalGas = totalGas + 0.0003;
      }

      var bal = amt - totalGas;
      console.log(bal, 'bal', adminGasFee, 'adminGasFee', userGasFee, totalGas);
      setAmount(bal?.toString());
    } else {
      console.log('else called');
      setAmount(amt?.toString());
    }
  }

  const onAmountChange = text => {
    if (text.includes(' ')) {
      setAmount(text.trim().replace(/[- #*;,<>\{\}\[\]\\\/]/gi, ''));
    } else {
      setAmount(text.replace(/[- #*;,<>\{\}\[\]\\\/]/gi, ''));
    }
  };

  const amountDisplayValue =
    !isEmpty(amount) &&
    String(walletDetailsFromRedux.accurateBal) === String(amount)
      ? formatBalanceDisplay(walletDetailsFromRedux)
      : amount;

  const toggleFiatCurrency = () => {
    if (fiatStatus === false) {
      setCurrency(selectedCurrency);
      setConvertSymbol(selectedCurrency);
      setDisplaySymbol(walletDetailsFromRedux.currencySymbol);
      setFiatStatus(true);
      setAmount('');
    } else {
      setCurrency(selectedCurrency);
      setDisplaySymbol(selectedCurrency);
      setConvertSymbol(walletDetailsFromRedux.currencySymbol);
      setFiatStatus(false);
      setAmount('');
    }
  };

  const inputBg =
    theme.theme === 'dark' ? theme.cardBackground || INPUT_BG : INPUT_BG;

  return (
    <>
      <SafeAreaView style={style.safeTop} />
      <SafeAreaView style={[style.safeMain, {backgroundColor: theme.background}]}>
        <AppMainHeader name={`Send ${symbol}`} leftImage={'backMain'} />

        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          enableResetScrollToCoords={false}
          contentContainerStyle={style.scrollContent}>
          {/* Available balance card */}
          <LinearGradient
            colors={[Colors.PRIMARY, Colors.BLUISHGREY]}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={style.balanceCard}>
            <View style={style.balanceIconWrap}>
              {CurrencyImages(
                walletDetailsFromRedux?.imgUrl || '',
                walletDetailsFromRedux?.tokenType,
                symbol,
                walletDetailsFromRedux?.capId,
              )}
            </View>
            <Text style={style.balanceLabel}>Available Balance</Text>
            <Text style={style.balanceAmount}>
              {displayBalance} {symbol}
            </Text>
          </LinearGradient>

          {/* Recipient */}
          <Text style={[style.sectionLabel, {color: theme.text}]}>
            Recipient Address
          </Text>
          <View style={[style.inputRow, {backgroundColor: inputBg}]}>
            <TextInput
              style={[style.addressInput, {color: theme.text}]}
              placeholder="Enter address"
              placeholderTextColor={Colors.GREY}
              value={toAddress?.toString()}
              onChangeText={setToaddress}
              selectionColor={Colors.PRIMARY}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity onPress={fetchCopiedText} style={style.pasteBtn}>
              <Text style={style.pasteText}>PASTE</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                props.navigation.navigate('WalletAddressList', {
                  tokenType: walletDetailsFromRedux?.tokenType,
                  walletaddress: walletDetailsFromRedux?.walletaddress,
                })
              }
              style={style.iconAction}>
              <Icon
                type={AppIcons.MaterialIcons}
                name="bookmark-border"
                size={22}
                color={Colors.PRIMARY}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => props.navigation.navigate('AppScanner')}
              style={style.iconAction}>
              <AntDesign name="scan1" color={Colors.PRIMARY} size={20} />
            </TouchableOpacity>
          </View>
          {toAddressErr === true && toAddress.length !== 0 && (
            <Text style={style.errorText}>Invalid Address</Text>
          )}

          {/* Amount */}
          <View style={style.amountHeaderRow}>
            <Text style={[style.sectionLabel, {color: theme.text, marginBottom: 0}]}>
              Amount
            </Text>
            <TouchableOpacity
              onPress={unitPrice > 0 ? toggleFiatCurrency : undefined}
              disabled={unitPrice <= 0}
              style={style.currencyPill}
              activeOpacity={0.85}>
              <Icon
                type={AppIcons.MaterialIcons}
                name="swap-horiz"
                size={16}
                color={Colors.PRIMARY}
              />
              <Text style={style.currencyPillText}>
                {unitPrice > 0
                  ? fiatStatus
                    ? walletDetailsFromRedux.currencySymbol
                    : convertSymbol.length > 6
                    ? `${convertSymbol.slice(0, 6)}..`
                    : convertSymbol || symbol
                  : symbol || 'Token'}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={[style.amountInputWrap, {backgroundColor: inputBg}]}>
            <TextInput
              style={[style.amountInput, {color: theme.text}]}
              keyboardType="decimal-pad"
              placeholder={
                fiatStatus
                  ? `0.00 ${selectedCurrency || defaultCurrencyRedux?.Code || ''}`
                  : `0.00 ${symbol}`
              }
              placeholderTextColor={Colors.GREY}
              value={amountDisplayValue}
              onChangeText={onAmountChange}
              selectionColor={Colors.PRIMARY}
            />
            <TouchableOpacity
              disabled={
                fiatStatus === true ||
                walletDetailsFromRedux?.tokenType === 'TRC20'
              }
              onPress={() => {
                if (fiatStatus !== true) {
                  maxAmount(walletDetailsFromRedux?.accurateBal.toString());
                }
              }}
              style={[
                style.maxBtn,
                (fiatStatus === true ||
                  walletDetailsFromRedux?.tokenType === 'TRC20') &&
                  style.maxBtnDisabled,
              ]}>
              <Text style={style.maxBtnText}>MAX</Text>
            </TouchableOpacity>
          </View>
          <Text style={style.approxText}>{approxText}</Text>

          {amountErr === true && (
            <Text style={style.errorText}>Your balance is low</Text>
          )}

          {/* Network */}
          <View style={[style.networkRow, {backgroundColor: inputBg}]}>
            <View style={style.networkIconWrap}>
              <Icon
                type={AppIcons.MaterialIcons}
                name="language"
                size={22}
                color={Colors.PRIMARY}
              />
            </View>
            <View style={style.networkTextWrap}>
              <Text style={style.networkLabel}>Network</Text>
              <Text style={[style.networkValue, {color: theme.text}]}>
                {symbol}
                {walletDetailsFromRedux?.tokenType
                  ? ` · ${walletDetailsFromRedux.tokenType}`
                  : ''}
              </Text>
            </View>
            <Icon
              type={AppIcons.MaterialIcons}
              name="check-circle"
              size={24}
              color={Colors.GREEN}
            />
          </View>

          {!isEmpty(parseFloat(adminFeeDetails?.feePer) * parseFloat(amount)) && (
            <Text style={style.feeHint}>
              Admin fee:{' '}
              {!isNaN((adminFeeDetails?.feePer / 100) * amount)
                ? parseFloat((adminFeeDetails?.feePer / 100) * amount).toFixed(8)
                : 0}{' '}
              {symbol}
            </Text>
          )}
        </KeyboardAwareScrollView>

        <View style={[style.footer, {backgroundColor: theme.background}]}>
          <AppButton
            disabled={!canContinue}
            borderRadius={28}
            marginBottom={16}
            marginTop={8}
            alignSelf="center"
            elevation={canContinue ? 4 : 0}
            fontSize={16}
            width="92%"
            fontColor={canContinue ? Colors.WHITE : Colors.GREY}
            backgroundColor={canContinue ? theme.primary : Colors.CARDCOLOR}
            fontWeight="bold"
            value={continueLabel}
            onPress={() => {
              if (canContinue) {
                addressValidateApi();
              }
            }}
          />
        </View>
      </SafeAreaView>
    </>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    safeTop: {
      flex: 0,
      backgroundColor: Colors.PRIMARY,
    },
    safeMain: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingBottom: 24,
    },
    balanceCard: {
      borderRadius: 20,
      paddingVertical: 28,
      alignItems: 'center',
      marginTop: 8,
      marginBottom: 22,
    },
    balanceIconWrap: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: Colors.WHITE,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
      overflow: 'hidden',
    },
    balanceLabel: {
      fontFamily: Fonts.Medium,
      fontSize: 13,
      color: 'rgba(255,255,255,0.9)',
      marginBottom: 6,
    },
    balanceAmount: {
      fontFamily: Fonts.Bold,
      fontSize: 26,
      color: Colors.WHITE,
    },
    sectionLabel: {
      fontFamily: Fonts.Bold,
      fontSize: 15,
      marginBottom: 10,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 14,
      paddingHorizontal: 12,
      minHeight: 52,
      marginBottom: 20,
    },
    addressInput: {
      flex: 1,
      fontFamily: Fonts.Medium,
      fontSize: 14,
      paddingVertical: 12,
    },
    pasteBtn: {
      paddingHorizontal: 6,
      paddingVertical: 8,
    },
    pasteText: {
      fontFamily: Fonts.Bold,
      fontSize: 12,
      color: Colors.PRIMARY,
    },
    iconAction: {
      padding: 6,
      marginLeft: 2,
    },
    amountHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 10,
    },
    currencyPill: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.CARDCOLOR,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
    },
    currencyPillText: {
      fontFamily: Fonts.semiBold,
      fontSize: 12,
      color: Colors.PRIMARY,
      marginLeft: 4,
    },
    amountInputWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 14,
      paddingLeft: 16,
      paddingRight: 8,
      minHeight: 52,
    },
    amountInput: {
      flex: 1,
      fontFamily: Fonts.semiBold,
      fontSize: 16,
      paddingVertical: 12,
    },
    maxBtn: {
      backgroundColor: Colors.CARDCOLOR,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 10,
    },
    maxBtnDisabled: {
      opacity: 0.45,
    },
    maxBtnText: {
      fontFamily: Fonts.Bold,
      fontSize: 12,
      color: Colors.PRIMARY,
    },
    approxText: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: Colors.GREY,
      textAlign: 'right',
      marginTop: 6,
      marginBottom: 18,
    },
    networkRow: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 12,
      marginBottom: 8,
    },
    networkIconWrap: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: Colors.WHITE,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    networkTextWrap: {
      flex: 1,
    },
    networkLabel: {
      fontFamily: Fonts.Medium,
      fontSize: 11,
      color: Colors.GREY,
      marginBottom: 2,
    },
    networkValue: {
      fontFamily: Fonts.Bold,
      fontSize: 15,
    },
    feeHint: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: Colors.GREY,
      marginTop: 8,
      textAlign: 'right',
    },
    errorText: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: Colors.RED,
      marginTop: -12,
      marginBottom: 12,
    },
    footer: {
      paddingHorizontal: 12,
    },
  });

export default WalletSend;
