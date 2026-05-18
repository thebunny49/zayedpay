import React, {useState, useContext, useEffect, useRef} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  StyleSheet,
  StatusBar,
} from 'react-native';
import QRCodeScanner from 'react-native-qrcode-scanner';
import Clipboard from '@react-native-clipboard/clipboard';
import Toast from 'react-native-simple-toast';
import {useTranslation} from 'react-i18next';
import themeContext from '../Theme/themeContext';
import {useDispatch} from 'react-redux';
import {addScanDetails} from '../../Redux/Actions/scanDetailsAction';
import isEmpty from '../Helper/isEmpty';
import {isWalletConnectUri} from '../Helper/walletConnectUri';
import {pairWalletConnect} from '../../Screens/Wallet/Pages/WalletConnect/walletConnectFlow';
import {Colors} from '../Theme/Colors';
import {RNCamera} from 'react-native-camera';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {Fonts} from '../../assets/Fonts/Fonts';

const AppScanner = props => {
  const {t} = useTranslation();
  const dispatch = useDispatch();
  const setScanDetails = item => dispatch(addScanDetails(item));
  const isWalletConnectMode = props?.route?.params?.mode === 'walletConnect';
  const handledScanRef = useRef(false);

  const theme = useContext(themeContext);
  const style = styles(theme);

  const [qrCodeData, SetQrCodeData] = useState('');
  const [isFlashOn, setIsFlashOn] = useState(false);

  const CopyAddress = () => {
    Clipboard.setString(qrCodeData);
    nav();
    setScanDetails(qrCodeData);
  };

  useEffect(() => {
    setScanDetails('');
    handledScanRef.current = false;
  }, []);
  useEffect(() => {
    if (!isWalletConnectMode && !isEmpty(qrCodeData)) {
      CopyAddress();
    }
  }, [qrCodeData]);
  const nav = () => {
    props.navigation.goBack();
  };

  const handleWalletConnectScan = uri => {
    if (handledScanRef.current) {
      return;
    }
    handledScanRef.current = true;
    const trimmedUri = uri?.trim();
    Toast.show(t('walletConnect.pairing'));
    props.navigation.goBack();
    setTimeout(() => {
      pairWalletConnect(trimmedUri);
    }, 350);
  };

  const onSuccess = e => {
    const data = e?.data?.trim?.() ?? e?.data ?? '';

    if (isWalletConnectMode) {
      if (!isWalletConnectUri(data)) {
        Toast.show(t('walletConnect.scanner.invalidQr'));
        return;
      }
      SetQrCodeData(data);
      handleWalletConnectScan(data);
      return;
    }

    SetQrCodeData(data);
  };

  function marker(color, size, borderLength, thickness, borderRadius) {
    return (
      <View style={{height: size, width: size}}>
        <View
          style={{
            position: 'absolute',
            height: borderLength,
            width: borderLength,
            top: 0,
            left: 0,
            borderColor: color,
            borderTopWidth: thickness,
            borderLeftWidth: thickness,
            borderTopLeftRadius: borderRadius,
          }}></View>
        <View
          style={{
            position: 'absolute',
            height: borderLength,
            width: borderLength,
            top: 0,
            right: 0,
            borderColor: color,
            borderTopWidth: thickness,
            borderRightWidth: thickness,
            borderTopRightRadius: borderRadius,
          }}></View>
        <View
          style={{
            position: 'absolute',
            height: borderLength,
            width: borderLength,
            bottom: 0,
            left: 0,
            borderColor: color,
            borderBottomWidth: thickness,
            borderLeftWidth: thickness,
            borderBottomLeftRadius: borderRadius,
          }}></View>
        <View
          style={{
            position: 'absolute',
            height: borderLength,
            width: borderLength,
            bottom: 0,
            right: 0,
            borderColor: color,
            borderBottomWidth: thickness,
            borderRightWidth: thickness,
            borderBottomRightRadius: borderRadius,
          }}></View>
      </View>
    );
  }

  return (
    <SafeAreaView style={style.container}>
      {/* <Header name={'Scan Address'} leftImage={'back'} /> */}
      <StatusBar
        barStyle={'light-content'}
        backgroundColor={theme.background}
      />
      <QRCodeScanner
        onRead={onSuccess}
        vibrate={true}
        containerStyle={{
          backgroundColor: theme.background,
        }}
        showMarker={true}
        flashMode={
          isFlashOn
            ? RNCamera.Constants.FlashMode.torch
            : RNCamera.Constants.FlashMode.off
        }
        customMarker={marker('white', '70%', '25%', 6, 20)}
        topContent={
          <View
            style={{
              flex: 1,
              width: '100%',
              marginTop: 20,
              backgroundColor: theme.background,
            }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginHorizontal: 20,
              }}>
              <View>
                <Text
                  style={{
                    fontSize: 12,
                    fontFamily: Fonts.Bold,
                    color: theme.text,
                  }}>
                  {isWalletConnectMode
                    ? t('walletConnect.scanner.title')
                    : 'Scanned Content'}
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    fontFamily: Fonts.Medium,
                    color: Colors.GREY,
                  }}>
                  {!isEmpty(qrCodeData)
                    ? qrCodeData?.slice(0, 30) + '..'
                    : isWalletConnectMode
                      ? t('walletConnect.scanner.hint')
                      : 'No text found!'}
                </Text>
              </View>

              <MaterialIcons
                name={isFlashOn ? 'flash-off' : 'flash-on'}
                style={{
                  alignSelf: 'center',
                  padding: 3,
                }}
                onPress={() => {
                  setIsFlashOn(!isFlashOn);
                }}
                color={theme.text}
                size={23}
              />
            </View>
          </View>
        }
        // bottomContent={
        //   <View>
        //     <TouchableOpacity
        //       onPress={() => {
        //         !isEmpty(qrCodeData)
        //           ? CopyAddress()
        //           : props?.navigation?.goBack();
        //       }}>
        //       <Text
        //         style={{
        //           fontSize: 12,
        //           fontFamily: Fonts.Bold,
        //           color: theme.text,
        //         }}>
        //         {!isEmpty(qrCodeData) ? 'Add' : 'Go Back'}
        //       </Text>
        //     </TouchableOpacity>
        //   </View>
        // }
      />
    </SafeAreaView>
  );
};

export default AppScanner;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
  });
