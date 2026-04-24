import React, {useContext} from 'react';
import {SafeAreaView, StyleSheet} from 'react-native';
import TransakWebView from '@transak/react-native-sdk';
import {WalletConstants} from '../../../../config/Wallet/WalletConstants';
import {Colors} from '../../../../Global/Theme/Colors';
import themeContext from '../../../../Global/Theme/themeContext';
import AppHeader from '../../../../Global/Components/AppHeader';

const TransakPay = props => {
  //theme config
  const theme = useContext(themeContext);
  const transakEventHandler = (event, data) => {
    switch (event) {
      case 'ORDER_PROCESSING':
        console.log(data);
        break;

      case 'ORDER_COMPLETED':
        console.log(data);
        break;

      default:
        console.log(data);
    }
  };

  console.log(WalletConstants.transakKey, 'WalletConstants.transakKey+++');

  return (
    <SafeAreaView style={styles.flexContainer}>
      <AppHeader name={'Transak'} leftImage={'back'} />
      <TransakWebView
        queryParams={{
          apiKey: WalletConstants.transakKey,
          environment: 'PRODUCTION',
          themeColor: Colors.PRIMARY,
          exchangeScreenTitle: 'Buy Crypto with FXST',
        }}
        onTransakEventHandler={transakEventHandler}
        style={{flex: 1}}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flexContainer: {
    flex: 1,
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

export default TransakPay;
