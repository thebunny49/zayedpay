import React, {useState, useContext, useEffect, useRef} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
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
import {pickImageAndScanQr} from '../Helper/scanQrFromImage';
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
  const [isPickingImage, setIsPickingImage] = useState(false);

  const CopyAddress = data => {
    const value = data ?? qrCodeData;
    Clipboard.setString(value);
    nav();
    setScanDetails(value);
  };

  useEffect(() => {
    setScanDetails('');
    handledScanRef.current = false;
  }, []);

  useEffect(() => {
    if (!isWalletConnectMode && !isEmpty(qrCodeData)) {
      CopyAddress(qrCodeData);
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

  const processScannedData = rawData => {
    const data = rawData?.trim?.() ?? rawData ?? '';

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

  const onSuccess = e => {
    processScannedData(e?.data);
  };

  const onUploadImagePress = async () => {
    if (isPickingImage) {
      return;
    }
    try {
      setIsPickingImage(true);
      const result = await pickImageAndScanQr();

      if (result.cancelled) {
        return;
      }

      if (result.error === 'no_qr') {
        Toast.show(t('walletConnect.scanner.noQrInImage'));
        return;
      }

      if (result.error) {
        Toast.show(t('walletConnect.scanner.pickImageFailed'));
        return;
      }

      processScannedData(result.data);
    } catch (err) {
      console.log('pickImageAndScanQr error', err);
      Toast.show(t('walletConnect.scanner.pickImageFailed'));
    } finally {
      setIsPickingImage(false);
    }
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
          }}
        />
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
          }}
        />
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
          }}
        />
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
          }}
        />
      </View>
    );
  }

  return (
    <SafeAreaView style={style.container}>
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
              <View style={{flex: 1, paddingRight: 12}}>
                <Text
                  style={{
                    fontSize: 12,
                    fontFamily: Fonts.Bold,
                    color: theme.text,
                  }}>
                  {isWalletConnectMode
                    ? t('walletConnect.scanner.title')
                    : t('walletConnect.scanner.scannedContent')}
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
                      : t('walletConnect.scanner.noTextFound')}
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
        bottomContent={
          <View style={style.bottomWrap}>
            <TouchableOpacity
              style={[
                style.uploadButton,
                {
                  backgroundColor: Colors.PRIMARY,
                  opacity: isPickingImage ? 0.7 : 1,
                },
              ]}
              onPress={onUploadImagePress}
              disabled={isPickingImage}
              activeOpacity={0.85}>
              {isPickingImage ? (
                <ActivityIndicator color={Colors.WHITE} size="small" />
              ) : (
                <MaterialIcons
                  name="photo-library"
                  color={Colors.WHITE}
                  size={22}
                />
              )}
              <Text style={style.uploadButtonText}>
                {isPickingImage
                  ? t('walletConnect.scanner.scanningImage')
                  : t('walletConnect.scanner.uploadImage')}
              </Text>
            </TouchableOpacity>
          </View>
        }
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
    bottomWrap: {
      width: '100%',
      paddingHorizontal: 20,
      paddingBottom: 28,
      alignItems: 'center',
      marginTop: 20,
    },
    uploadButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      paddingHorizontal: 20,
      borderRadius: 25,
      minWidth: 220,
      backgroundColor: Colors.PRIMARY,
    },
    uploadButtonText: {
      color: Colors.WHITE,
      fontFamily: Fonts.Bold,
      fontSize: 13,
      marginLeft: 8,
    },
  });
