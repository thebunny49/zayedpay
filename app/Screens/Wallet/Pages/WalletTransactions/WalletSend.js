import React, {useContext, useEffect, useState} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';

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
import AppHeader from '../../../../Global/Components/AppHeader';
import AppPhonePad from '../../../../Global/Components/AppPhonePad';
import AppInput from '../../../../Global/Components/AppInput';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import AppButton from '../../../../Global/Components/AppButton';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import {getAdminFeeApi} from '../../../../api/Actions';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {convert} from '../../../../Global/Helper/convert';
import {getMaxGasFee} from '../../../../BlockChainActions/EVMActions';
import {BigNumber} from '@ethersproject/bignumber';
import Toast from 'react-native-simple-toast';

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

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.background,
      }}>
      <AppHeader
        name={`Send ${walletDetailsFromRedux?.currencySymbol} (${walletDetailsFromRedux?.tokenType})`}
        leftImage={'back'}
      />
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        enableResetScrollToCoords={false}>
        <View style={{marginBottom: 10, marginTop: 10}}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginHorizontal: 20,
              alignItems: 'center',
            }}>
            <TouchableOpacity
              onPress={() => {
                props.navigation.navigate('WalletAddressList', {
                  tokenType: walletDetailsFromRedux?.tokenType,
                  walletaddress: walletDetailsFromRedux?.walletaddress,
                });
              }}>
              <Icon
                type={AppIcons.Entypo}
                name={'wallet'}
                size={25}
                color={theme.text}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                if (!isEmpty(addressBookAddress)) {
                  setToaddress(addressBookAddress);
                }
              }}>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                {!isEmpty(addressBookAddress) && (
                  <Icon
                    type={AppIcons.Ionicons}
                    name={'add-circle'}
                    size={25}
                    color={Colors.LIGHTGREY}
                  />
                )}
                <Text
                  style={{
                    fontFamily: Fonts.semiBold,
                    fontSize: 10,
                    color: Colors.LIGHTGREY,
                  }}>
                  {!isEmpty(addressBookAddress)
                    ? addressBookAddress.slice(0, 10) +
                      '...' +
                      addressBookAddress.substr(addressBookAddress?.length - 15)
                    : ''}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          <View
            style={{
              flexDirection: 'row',
              backgroundColor: theme.cardBackground,
              borderColor: Colors.GREY,
              borderRadius: 8,
              alignItems: 'center',
              marginHorizontal: 20,
              height: 50,
              marginTop: 5,
            }}>
            <View style={{width: '80%'}}>
              <AppInput
                backgroundColor={theme.cardBackground}
                fontColor={theme.text}
                fontSize={12}
                placeholderTextColor={Colors.GREY}
                placeholder={'Receiver Address'}
                value={toAddress?.toString()}
                selectionColor={Colors.PRIMARY}
                height={45}
                onChangeText={toAddress => {
                  setToaddress(toAddress);
                }}
                style={{
                  borderRadius: 8,
                  borderColor: 'transparent',
                  width: '100%',
                }}
              />
            </View>
            <View
              style={{
                width: '20%',
                flexDirection: 'row',
                justifyContent: 'flex-end',
                padding: 5,
              }}>
              <TouchableOpacity
                onPress={() => {
                  props.navigation.navigate('AppScanner');
                }}>
                <View
                  style={{
                    backgroundColor: Colors.PRIMARY,
                    borderRadius: 5,
                    padding: 3,
                  }}>
                  <AntDesign name="scan1" color={Colors.WHITE} size={20} />
                </View>
              </TouchableOpacity>
              {!isEmpty(toAddress) && (
                <Icon
                  type={AppIcons.AntDesign}
                  name={'closecircle'}
                  size={25}
                  color={Colors.GREY}
                  style={{marginHorizontal: 5}}
                  onPress={() => {
                    setToaddress('');
                  }}
                />
              )}
            </View>
          </View>
          {toAddressErr == true && toAddress.length != 0 && (
            <Text
              style={{
                marginHorizontal: 25,
                fontFamily: Fonts.Medium,
                fontSize: 12,
                color: 'red',
                alignSelf: 'flex-start',
              }}>
              Invalid Address
            </Text>
          )}
          <TouchableOpacity
            onPress={() => {
              fetchCopiedText();
            }}>
            <View
              style={{
                flexDirection: 'row',
                alignSelf: 'flex-end',
                alignItems: 'center',
                marginTop: 10,
                marginHorizontal: 20,
              }}>
              <Icon
                type={AppIcons.MaterialIcons}
                name={'content-paste'}
                size={25}
                color={theme.text}
              />
              <Text
                style={{
                  fontSize: 12,
                  color: theme.text,
                  fontFamily: Fonts.Bold,
                }}>
                PASTE
              </Text>
            </View>
          </TouchableOpacity>
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: theme.cardBackground,
              borderColor: Colors.GREY,
              borderRadius: 8,
              alignItems: 'center',
              marginHorizontal: 20,
              height: 50,
              marginTop: 10,
            }}>
            <View style={{width: '75%'}}>
              <AppInput
                backgroundColor={theme.cardBackground}
                keyboardType={'decimal-pad'}
                fontColor={theme.text}
                fontSize={12}
                placeholderTextColor={Colors.GREY}
                placeholder={
                  fiatStatus == true
                    ? 'Amount ' + selectedCurrency
                    : 'Amount ' + walletDetailsFromRedux.currencySymbol
                }
                value={
                  !isEmpty(amount) &&
                  walletDetailsFromRedux.accurateBal == amount
                    ? parseFloat(amount)?.toFixed(6)
                    : amount
                }
                selectionColor={Colors.PRIMARY}
                height={45}
                onChangeText={amount => {
                  if (amount.includes(' ')) {
                    setAmount(
                      amount.trim().replace(/[- #*;,<>\{\}\[\]\\\/]/gi, ''),
                    );
                  } else {
                    setAmount(amount.replace(/[- #*;,<>\{\}\[\]\\\/]/gi, ''));
                  }
                }}
                style={{
                  borderRadius: 8,
                  borderColor: 'transparent',
                  width: '100%',
                }}
              />
            </View>
            <View
              style={{
                width: '25%',
                flexDirection: 'row',
                justifyContent: 'flex-end',
              }}>
              {fiatStatus != true &&
                walletDetailsFromRedux?.tokenType != 'TRC20' && (
                  <TouchableOpacity
                    onPress={() => {
                      if (fiatStatus != true) {
                        maxAmount(
                          walletDetailsFromRedux?.accurateBal.toString(),
                        );
                      }
                    }}>
                    <View
                      style={{
                        backgroundColor: Colors.PRIMARY,
                        borderRadius: 5,
                        padding: 3,
                      }}>
                      <Text
                        style={{
                          fontSize: 12,
                          color: Colors.WHITE,
                          fontFamily: Fonts.semiBold,
                        }}>
                        MAX
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}

              <TouchableOpacity
                onPress={() => {
                  if (fiatStatus == false) {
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
                }}>
                <View
                  style={{
                    backgroundColor: Colors.GREY,
                    borderRadius: 5,
                    padding: 3,
                    marginHorizontal: 5,
                  }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: Colors.WHITE,
                      fontFamily: Fonts.semiBold,
                    }}>
                    {walletDetailsFromRedux.fiatVal != 0
                      ? convertSymbol.length > 4
                        ? convertSymbol?.slice(0, 4) + '..'
                        : convertSymbol
                      : 'token'}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {amountErr == true && amountErr.length != 0 && (
            <Text
              style={{
                fontFamily: Fonts.Medium,
                fontSize: 12,
                color: 'red',
                marginHorizontal: 25,
                alignSelf: 'flex-start',
              }}>
              Your balance is low
            </Text>
          )}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              alignSelf: 'flex-end',
              marginHorizontal: 20,
              marginTop: 5,
            }}>
            <Text
              style={{
                color: Colors.GREY,
                fontFamily: Fonts.Bold,
              }}>
              Balance -
            </Text>
            <Text
              style={{
                color: theme.text,
                fontFamily: Fonts.Bold,
                marginHorizontal: 5,
              }}>
              {walletDetailsFromRedux.currencySymbol == 'BTC'
                ? walletDetailsFromRedux.balance?.toFixed(6)
                : walletDetailsFromRedux.currencySymbol == 'BNB'
                ? walletDetailsFromRedux.balance?.toFixed(4)
                : walletDetailsFromRedux.currencySymbol == 'ETH'
                ? walletDetailsFromRedux.balance?.toFixed(5)
                : walletDetailsFromRedux.currencySymbol == 'TRX'
                ? walletDetailsFromRedux.balance?.toFixed(3)
                : walletDetailsFromRedux.balance?.toFixed(3)}
            </Text>
          </View>

          {!isEmpty(
            parseFloat(adminFeeDetails?.feePer) * parseFloat(amount),
          ) && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                alignSelf: 'flex-end',
                marginHorizontal: 20,
                marginTop: 5,
              }}>
              {console.log(adminFeeDetails?.feePer, 'adminFeeDetails?.feePer,')}
              <Text
                style={{
                  color: Colors.GREY,
                  fontFamily: Fonts.Bold,
                }}>
                Admin Fee -
              </Text>

              <Text
                style={{
                  color: theme.text,
                  fontFamily: Fonts.Bold,
                  marginHorizontal: 5,
                }}>
                {!isNaN((adminFeeDetails?.feePer / 100) * amount)
                  ? parseFloat(
                      (adminFeeDetails?.feePer / 100) * amount,
                    ).toFixed(8)
                  : 0}
              </Text>
            </View>
          )}

          {walletDetailsFromRedux.fiatVal != 0 && (
            <>
              {fiatAmount != 'NaN' && (
                <AppInput
                  rightText={displaySymbol}
                  value={parseFloat(fiatAmount).toFixed(10)}
                  backgroundColor={theme.cardBackground}
                  fontColor={theme.text}
                  fontSize={12}
                  placeholderTextColor={Colors.GREY}
                  placeholder={'0.00'}
                  style={{borderColor: 'transparent'}}
                  borderRadius={8}
                  height={50}
                  editable={false}
                  alignSelf={'center'}
                />
              )}
            </>
          )}
        </View>
      </KeyboardAwareScrollView>

      {/* for check low balance */}
      {/* <AppPhonePad setAmount={setAmount} amount={amount} /> */}
      <View style={{backgroundColor: theme.background}}>
        {walletDetailsFromRedux.balance == 0 ||
        walletDetailsFromRedux.balance == '0' ? (
          <AppButton
            disabled
            borderRadius={25}
            marginBottom={15}
            marginTop={10}
            alignSelf={'center'}
            elevation={5}
            fontSize={14}
            fontColor={Colors.WHITE}
            fontWeight={'bold'}
            value={walletDetailsFromRedux.currencySymbol + ' Balance is low'}
          />
        ) : (
          <>
            {walletDetailsFromRedux?.currencySymbol != 'BTC' ? (
              <>
                {toAddress.length != 0 && amount.length != 0 ? (
                  <AppButton
                    borderRadius={25}
                    marginBottom={15}
                    marginTop={10}
                    alignSelf={'center'}
                    elevation={5}
                    fontSize={14}
                    width={'90%'}
                    fontColor={Colors.WHITE}
                    backgroundColor={theme.primary}
                    fontWeight={'bold'}
                    value={'SEND'}
                    onPress={() => {
                      addressValidateApi();
                    }}
                  />
                ) : (
                  <AppButton
                    disabled
                    borderRadius={25}
                    marginBottom={15}
                    marginTop={10}
                    alignSelf={'center'}
                    elevation={5}
                    fontSize={14}
                    fontColor={theme.background}
                    fontWeight={'bold'}
                    value={'SEND'}
                    width={'90%'}
                  />
                )}
              </>
            ) : (
              <>
                {toAddress.length != 0 && amount >= minimumInvest ? (
                  <AppButton
                    borderRadius={25}
                    marginBottom={15}
                    marginTop={10}
                    alignSelf={'center'}
                    elevation={5}
                    fontSize={14}
                    width={'90%'}
                    fontColor={Colors.WHITE}
                    backgroundColor={theme.primary}
                    fontWeight={'bold'}
                    value={'SEND'}
                    onPress={() => {
                      addressValidateApi();
                    }}
                  />
                ) : (
                  <AppButton
                    disabled
                    borderRadius={25}
                    marginBottom={15}
                    marginTop={10}
                    alignSelf={'center'}
                    elevation={5}
                    fontSize={14}
                    fontColor={theme.background}
                    fontWeight={'bold'}
                    value={`${walletDetailsFromRedux?.currencySymbol} minimum amount ${minimumInvest}`}
                    width={'90%'}
                  />
                )}
              </>
            )}
          </>
        )}
      </View>
    </SafeAreaView>
  );
};

export default WalletSend;
