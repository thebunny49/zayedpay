import React, {useContext, useState, useEffect} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  StyleSheet,
  ScrollView,
  BackHandler,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import {useSelector, useDispatch} from 'react-redux';
import AppHeader from '../../../../Global/Components/AppHeader';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppButton from '../../../../Global/Components/AppButton';
import Toast from 'react-native-simple-toast';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {
  transferBTC,
  transferCrypto,
} from '../../../../BlockChainActions/Wallet';
import {setTransactionStatus} from '../../../../Redux/Actions/walletDetailsAction';
import {useFocusEffect} from '@react-navigation/native';
import {SaveCommissionApi} from '../../../../api/Actions';
import {convert} from '../../../../Global/Helper/convert';

const ConfirmTransfer = props => {
  //redux
  const transactionDataFromRedux = useSelector(
    state => state.transactionDataReducer.transactionData,
  );
  const amountToBeSend = useSelector(
    state => state.walletSendDataReducer.sendData,
  );
  const defaultCurrencyRedux = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );
  const notificationStatus = useSelector(
    state => state.notificationStatusReducer.notificationStatus,
  );
  const dispatch = useDispatch();

  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);
  const [isLoading, loader] = useState(false);
  const [defaultCurrency, setDefaultCurrency] = useState('');
  const [convertValForEnteredAmount, setConvertValForEnteredAmount] =
    useState('');
  const [convertValForTotalBal, setConvertValForTotalBal] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        props.navigation.navigate('WalletSend');
        return true;
      };

      // Add Event Listener for hardwareBackPress
      BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => {
        // Once the Screen gets blur Remove Event Listener
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, []),
  );

  //addressValidate api
  const withdrawApiCall = async () => {
    let amount = transactionDataFromRedux?.amount;
    let params = {
      toAddress: transactionDataFromRedux?.toAddress,
      fromAddress: transactionDataFromRedux?.item?.walletaddress,
      amount: amount,
      privKey: transactionDataFromRedux?.item?.privKey,
      tokenType: transactionDataFromRedux?.item?.tokenType,
      contractAddress: transactionDataFromRedux?.item?.contractAddress,
      decimal: transactionDataFromRedux?.item?.decimal,
      adminaddress: transactionDataFromRedux?.adminAddress,
      currencyName: transactionDataFromRedux?.item?.currencyName,
      evmType: transactionDataFromRedux?.item?.evmType,
      balance: transactionDataFromRedux?.item?.accurateBal,
      fee: transactionDataFromRedux?.fee,
      walletAddress: transactionDataFromRedux?.item?.walletaddress,
      fromDecimal: transactionDataFromRedux?.item?.decimal,
    };

    console.log(params, 'withdrawApiCall params');
    // return;
    loader(true);
    const {hash, status, msg, explorerURL} =
      params?.evmType != 'BTC'
        ? await transferCrypto(params, transactionDataFromRedux?.item)
        : await transferBTC(params);

    await nav(msg, hash, explorerURL);
  };

  const adminFeeTransfer = async () => {
    let amount = await convert(transactionDataFromRedux?.fee_amount);
    // console.log('amount++++', amount);
    let params = {
      toAddress: transactionDataFromRedux?.adminAddress,
      fromAddress: transactionDataFromRedux?.item?.walletaddress,
      amount: amount,
      privKey: transactionDataFromRedux?.item?.privKey,
      tokenType: transactionDataFromRedux?.item?.tokenType,
      contractAddress: transactionDataFromRedux?.item?.contractAddress,
      decimal: transactionDataFromRedux?.item?.decimal,
      currencyName: transactionDataFromRedux?.item?.currencyName,
      evmType: transactionDataFromRedux?.item?.evmType,
      balance: transactionDataFromRedux?.item?.accurateBal,
      walletAddress: transactionDataFromRedux?.item?.walletaddress,
      fromDecimal: transactionDataFromRedux?.item?.decimal,
    };
    console.log('adminFeeTransfer params', params);

    const {hash, status, msg, explorerURL} = await transferCrypto(
      params,
      transactionDataFromRedux?.item,
    );

    console.log('adminfee hash', hash, 'status', status, 'msg', msg);

    return {
      admintxhash: hash,
      admintxstatus: status,
      admintxmsg: msg,
    };
  };

  const saveTransaction = async (hash, message) => {
    let params = {
      currencyaddress: transactionDataFromRedux?.item?.walletaddress,
      address: transactionDataFromRedux?.adminAddress,
      symbol: transactionDataFromRedux?.item?.currencySymbol,
      hash: hash,
      amount: transactionDataFromRedux?.amount?.toString(),
      commissionfee: transactionDataFromRedux?.fee_amount,
      chainId: transactionDataFromRedux?.chainId,
      message: message,
    };
    console.log(params, 'res for saveTransaction');
    const {status} = await SaveCommissionApi(params);
  };

  useEffect(() => {
    if (!isEmpty(defaultCurrencyRedux)) {
      getDefaultCurrency();
    }
  }, [defaultCurrencyRedux]);

  const nav = async (msg, hash, explorerURL) => {
    if (!isEmpty(hash)) {
      if (transactionDataFromRedux?.item?.evmType != 'BTC') {
        setTimeout(async () => {
          const {admintxhash, admintxstatus, admintxmsg} =
            await adminFeeTransfer();
          console.log(admintxhash, 'admintxhash+++');
          //save admin fee transactions
          saveTransaction(admintxhash, admintxmsg);
          loader(false);
          dispatch(
            setTransactionStatus({hash: hash, explorerURL: explorerURL}),
          );
          props.navigation.navigate('WalletHome');
          Toast.show(msg);
        }, 5000);
      } else {
        dispatch(setTransactionStatus({hash: hash, explorerURL: explorerURL}));
        console.log('called save transaction');
        //save admin fee transactions
        saveTransaction(hash, msg);
        props.navigation.navigate('WalletHome');
        Toast.show(msg);
      }
    } else {
      loader(false);
      props.navigation.navigate('WalletHome');
      Toast.show(msg);
    }
  };

  //get DefaultCurrency from db
  const getDefaultCurrency = () => {
    setDefaultCurrency(defaultCurrencyRedux?.Code);
  };

  useEffect(() => {
    getConvertedValueForSendAmount();
    getConvertedValueForTotalBal();
  }, [amountToBeSend, transactionDataFromRedux]);

  const getConvertedValueForSendAmount = () => {
    const val =
      parseFloat(amountToBeSend) *
      parseFloat(transactionDataFromRedux.item.fiatVal);

    setConvertValForEnteredAmount(val.toFixed(10));
  };

  const getConvertedValueForTotalBal = () => {
    const val =
      parseFloat(transactionDataFromRedux.item.accurateBal) *
      parseFloat(transactionDataFromRedux.item.fiatVal);
    setConvertValForTotalBal(val.toFixed(10));
  };
  return (
    <SafeAreaView style={style.container}>
      <AppHeader
        name={'Transfer' + ' ' + transactionDataFromRedux.item.currencySymbol}
        leftImage={'Transferback'}
      />
      <ScrollView>
        {/* total balance details */}
        <View
          style={{
            flexDirection: 'column',
            alignItems: 'center',
            marginTop: '10%',
          }}>
          <Text
            style={{
              color: Colors.GREY,
              fontFamily: Fonts.Bold,
              fontSize: 20,
            }}>
            Total Balance:
          </Text>
          <Text
            style={{
              color: theme.text,
              fontFamily: Fonts.Regular,
              fontSize: 30,
            }}>
            {transactionDataFromRedux.item.balance.toFixed(6)}{' '}
            {transactionDataFromRedux.item.currencySymbol}
          </Text>
          {!isEmpty(convertValForTotalBal) && (
            <Text
              style={{
                color: Colors.GREY,
                fontFamily: Fonts.Bold,
                fontSize: 14,
              }}>
              {defaultCurrency}
              {convertValForTotalBal}
            </Text>
          )}
        </View>

        {/* amount to be send details */}

        <View
          style={{
            flexDirection: 'column',
            alignItems: 'center',
            marginTop: '10%',
          }}>
          <Text
            style={{
              color: Colors.GREY,
              fontFamily: Fonts.Bold,
              fontSize: 20,
            }}>
            Amount to be Send:
          </Text>
          <Text
            style={{
              color: theme.text,
              fontFamily: Fonts.Regular,
              fontSize: 30,
            }}>
            {parseFloat(amountToBeSend).toFixed(6)}{' '}
            {transactionDataFromRedux.item.currencySymbol}
          </Text>
          {!isEmpty(convertValForEnteredAmount) && (
            <Text
              style={{
                color: Colors.GREY,
                fontFamily: Fonts.Bold,
                fontSize: 14,
              }}>
              {defaultCurrency}
              {convertValForEnteredAmount}
            </Text>
          )}
        </View>

        <View
          style={{
            borderRadius: 5,
            elevation: 5,
            marginHorizontal: 20,
            marginTop: 20,
            borderColor: theme.cardBackground,
            backgroundColor: theme.cardBackground,
          }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              padding: 10,
            }}>
            <Text
              style={{
                color: theme.text,
                fontFamily: Fonts.Bold,
                fontSize: 14,
              }}>
              Asset:
            </Text>

            <Text
              style={{
                color: Colors.GREY,
                fontFamily: Fonts.Bold,
                fontSize: 14,
              }}>
              {transactionDataFromRedux.item.currencyName}{' '}
              {transactionDataFromRedux.item.currencySymbol}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              padding: 10,
            }}>
            <Text
              style={{
                color: theme.text,
                fontFamily: Fonts.Bold,
                fontSize: 14,
              }}>
              From:
            </Text>

            <Text
              style={{
                color: Colors.GREY,
                fontFamily: Fonts.Bold,
                fontSize: 14,
              }}>
              {transactionDataFromRedux.item.walletaddress.substring(1, 10)}....
              {transactionDataFromRedux.item.walletaddress.substring(32, 42)}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              padding: 10,
            }}>
            <Text
              style={{
                color: theme.text,
                fontFamily: Fonts.Bold,
                fontSize: 14,
              }}>
              To:
            </Text>

            <Text
              style={{
                color: Colors.GREY,
                fontFamily: Fonts.Bold,
                fontSize: 14,
              }}>
              {transactionDataFromRedux.toAddress.substring(1, 10)}....
              {transactionDataFromRedux.toAddress.substring(32, 42)}
            </Text>
          </View>
        </View>
        {isLoading == true ? (
          <AppButton
            width={'90%'}
            height={45}
            borderRadius={25}
            marginBottom={5}
            marginTop={20}
            alignSelf={'center'}
            elevation={5}
            disabled={true}
            fontSize={14}
            fontColor={Colors.BLACK}
            style={{fontFamily: Fonts.Bold}}
            fontWeight={'bold'}
            value={'processing..'}
          />
        ) : (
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
            style={{fontFamily: Fonts.Bold}}
            backgroundColor={theme.primary}
            fontWeight={'bold'}
            value={'Transfer'}
            onPress={() => {
              withdrawApiCall();
            }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};
export default ConfirmTransfer;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    invalidPhraseTxt: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: 'red',
      alignSelf: 'flex-start',
    },
  });
