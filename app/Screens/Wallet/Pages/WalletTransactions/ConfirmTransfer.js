import React, {useContext, useState, useEffect} from 'react';
import {Text, View, SafeAreaView, StyleSheet, ScrollView, BackHandler} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import {useSelector} from 'react-redux';
import AppMainHeader from '../../../../Global/Components/AppMainHeader';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppButton from '../../../../Global/Components/AppButton';
import Toast from 'react-native-simple-toast';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {
  transferBTC,
  transferCrypto,
} from '../../../../BlockChainActions/Wallet';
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
    const getNetworkLabel = () => {
      if (transactionDataFromRedux?.item?.evmType === 'ETH') {
        return 'Ethereum';
      }
      if (transactionDataFromRedux?.item?.evmType === 'BNB') {
        return 'BNB Smart Chain';
      }
      if (transactionDataFromRedux?.item?.evmType === 'BTC') {
        return 'Bitcoin';
      }
      if (transactionDataFromRedux?.item?.tokenType === 'TRC20') {
        return 'Tron';
      }
      return transactionDataFromRedux?.item?.tokenType;
    };

    const feeValue =
      !isNaN((transactionDataFromRedux?.fee / 100) * amountToBeSend) &&
      !isEmpty(amountToBeSend)
        ? parseFloat((transactionDataFromRedux?.fee / 100) * amountToBeSend).toFixed(
            8,
          )
        : '0';

    if (!isEmpty(hash)) {
      if (transactionDataFromRedux?.item?.evmType != 'BTC') {
        setTimeout(async () => {
          const {admintxhash, admintxstatus, admintxmsg} =
            await adminFeeTransfer();
          console.log(admintxhash, 'admintxhash+++');
          //save admin fee transactions
          saveTransaction(admintxhash, admintxmsg);
          loader(false);
          props.navigation.replace('TransactionStatus', {
            hash: hash,
            explorerURL: explorerURL,
            amount: amountToBeSend,
            currencySymbol: transactionDataFromRedux?.item?.currencySymbol,
            tokenType: transactionDataFromRedux?.item?.tokenType,
            toAddress: transactionDataFromRedux?.toAddress,
            network: getNetworkLabel(),
            feeAmount: feeValue,
          });
        }, 5000);
      } else {
        console.log('called save transaction');
        //save admin fee transactions
        saveTransaction(hash, msg);
        props.navigation.replace('TransactionStatus', {
          hash: hash,
          explorerURL: explorerURL,
          amount: amountToBeSend,
          currencySymbol: transactionDataFromRedux?.item?.currencySymbol,
          tokenType: transactionDataFromRedux?.item?.tokenType,
          toAddress: transactionDataFromRedux?.toAddress,
          network: getNetworkLabel(),
          feeAmount: feeValue,
        });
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

  const shortAddr = value => {
    if (isEmpty(value)) {
      return '--';
    }
    const txt = `${value}`;
    if (txt.length <= 14) {
      return txt;
    }
    return `${txt.slice(0, 8)}...${txt.slice(-6)}`;
  };

  const networkLabel = () => {
    if (transactionDataFromRedux?.item?.evmType === 'ETH') {
      return 'Ethereum';
    }
    if (transactionDataFromRedux?.item?.evmType === 'BNB') {
      return 'BNB Smart Chain';
    }
    if (transactionDataFromRedux?.item?.evmType === 'BTC') {
      return 'Bitcoin';
    }
    if (transactionDataFromRedux?.item?.tokenType === 'TRC20') {
      return 'Tron';
    }
    return transactionDataFromRedux?.item?.tokenType;
  };

  return (
    <>
      <SafeAreaView style={{flex: 0, backgroundColor: Colors.PRIMARY}} />
      <SafeAreaView style={style.container}>
      <AppMainHeader
  name={'Transfer' + ' ' + transactionDataFromRedux.item.currencySymbol}
  leftImage={'Transferback'}
/>
        <ScrollView
          style={{flex: 1, paddingHorizontal: 16, paddingTop: 12}}
          showsVerticalScrollIndicator={false}>
          <View
            style={{
              backgroundColor: Colors.WHITE,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: '#E5E7EB',
              paddingVertical: 18,
              paddingHorizontal: 16,
              alignItems: 'center',
            }}>
            <Text
              style={{
                fontFamily: Fonts.Medium,
                fontSize: 12,
                color: Colors.GREY,
              }}>
              You are sending
            </Text>
            <Text
              style={{
                marginTop: 4,
                fontFamily: Fonts.Bold,
                fontSize: 24,
                color: theme.text,
              }}>
              {parseFloat(amountToBeSend).toFixed(6)}{' '}
              {transactionDataFromRedux.item.currencySymbol}
            </Text>
            {!isEmpty(convertValForEnteredAmount) && (
              <Text
                style={{
                  marginTop: 2,
                  fontFamily: Fonts.Medium,
                  fontSize: 12,
                  color: Colors.GREY,
                }}>
                {defaultCurrency}
                {convertValForEnteredAmount}
              </Text>
            )}
            <Text
              style={{
                marginTop: 10,
                fontFamily: Fonts.Medium,
                fontSize: 12,
                color: Colors.GREY,
                textAlign: 'center',
              }}>
              Review the details carefully before confirming this transaction.
            </Text>
          </View>

          <View
            style={{
              marginTop: 12,
              backgroundColor: Colors.WHITE,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: '#E5E7EB',
              paddingHorizontal: 14,
              paddingVertical: 8,
            }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingVertical: 8,
              }}>
              <Text
                style={{
                  fontFamily: Fonts.semiBold,
                  fontSize: 12,
                  color: Colors.GREY,
                }}>
                From
              </Text>
              <Text
                style={{
                  fontFamily: Fonts.Medium,
                  fontSize: 12,
                  color: theme.text,
                }}>
                {shortAddr(transactionDataFromRedux.item.walletaddress)}
              </Text>
            </View>
            <View style={{height: 1, backgroundColor: '#EEF2F6'}} />
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingVertical: 8,
              }}>
              <Text
                style={{
                  fontFamily: Fonts.semiBold,
                  fontSize: 12,
                  color: Colors.GREY,
                }}>
                To
              </Text>
              <Text
                style={{
                  fontFamily: Fonts.Medium,
                  fontSize: 12,
                  color: theme.text,
                }}>
                {shortAddr(transactionDataFromRedux.toAddress)}
              </Text>
            </View>
            <View style={{height: 1, backgroundColor: '#EEF2F6'}} />
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingVertical: 8,
              }}>
              <Text
                style={{
                  fontFamily: Fonts.semiBold,
                  fontSize: 12,
                  color: Colors.GREY,
                }}>
                Network
              </Text>
              <Text
                style={{
                  fontFamily: Fonts.Medium,
                  fontSize: 12,
                  color: theme.text,
                }}>
                {networkLabel()}
              </Text>
            </View>
          </View>

          <View
            style={{
              marginTop: 12,
              backgroundColor: Colors.WHITE,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: '#E5E7EB',
              paddingHorizontal: 14,
              paddingVertical: 10,
            }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingVertical: 4,
              }}>
              <Text
                style={{
                  fontFamily: Fonts.semiBold,
                  fontSize: 12,
                  color: Colors.GREY,
                }}>
                Network Fee
              </Text>
              <Text
                style={{
                  fontFamily: Fonts.Medium,
                  fontSize: 12,
                  color: theme.text,
                }}>
                {transactionDataFromRedux?.fee} %
              </Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingVertical: 4,
                marginTop: 6,
              }}>
              <Text
                style={{
                  fontFamily: Fonts.semiBold,
                  fontSize: 12,
                  color: Colors.GREY,
                }}>
                Total Balance
              </Text>
              <Text
                style={{
                  fontFamily: Fonts.Medium,
                  fontSize: 12,
                  color: theme.text,
                }}>
                {transactionDataFromRedux.item.balance.toFixed(6)}{' '}
                {transactionDataFromRedux.item.currencySymbol}
              </Text>
            </View>
            {!isEmpty(convertValForTotalBal) && (
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  paddingVertical: 2,
                  marginTop: 2,
                }}>
                <Text
                  style={{
                    fontFamily: Fonts.semiBold,
                    fontSize: 12,
                    color: Colors.GREY,
                  }}>
                  Total Balance (Fiat)
                </Text>
                <Text
                  style={{
                    fontFamily: Fonts.Medium,
                    fontSize: 12,
                    color: theme.text,
                  }}>
                  {defaultCurrency}
                  {convertValForTotalBal}
                </Text>
              </View>
            )}
          </View>

          <View style={{marginTop: 18, marginBottom: 16}}>
            {isLoading ? (
              <AppButton
                width={'100%'}
                height={48}
                borderRadius={12}
                marginBottom={8}
                alignSelf={'center'}
                elevation={3}
                disabled={true}
                fontSize={14}
                fontColor={Colors.BLACK}
                fontFamily={Fonts.Bold}
                value={'Processing...'}
              />
            ) : (
              <>
                <AppButton
                  width={'100%'}
                  height={48}
                  borderRadius={12}
                  marginBottom={8}
                  alignSelf={'center'}
                  elevation={3}
                  fontSize={14}
                  fontColor={Colors.WHITE}
                  fontFamily={Fonts.Bold}
                  backgroundColor={theme.primary}
                  value={'Confirm & Send'}
                  onPress={withdrawApiCall}
                />
                <AppButton
                  width={'100%'}
                  height={44}
                  borderRadius={10}
                  alignSelf={'center'}
                  elevation={0}
                  fontSize={13}
                  fontColor={Colors.GREY}
                  fontFamily={Fonts.semiBold}
                  backgroundColor={theme.background}
                  value={'Cancel'}
                  onPress={() => props.navigation.goBack()}
                />
              </>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
};
export default ConfirmTransfer;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
  });
