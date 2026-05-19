import {Platform} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import BarcodeScanning from '@react-native-ml-kit/barcode-scanning';

/**
 * Pick a photo from gallery and decode the first QR / barcode found.
 */
export const pickImageAndScanQr = async () => {
  const pickerResult = await launchImageLibrary({
    mediaType: 'photo',
    selectionLimit: 1,
    quality: 1,
  });

  if (pickerResult.didCancel) {
    return {cancelled: true};
  }

  if (pickerResult.errorCode) {
    return {
      cancelled: false,
      error: pickerResult.errorMessage || pickerResult.errorCode,
    };
  }

  const uri = pickerResult.assets?.[0]?.uri;
  if (!uri) {
    return {cancelled: false, error: 'no_image'};
  }

  const imagePath = normalizeImagePath(uri);
  const barcodes = await BarcodeScanning.scan(imagePath);
  const qrValue =
    barcodes?.find?.(b => b?.value)?.value ||
    barcodes?.[0]?.value ||
    '';

  if (!qrValue?.trim?.()) {
    return {cancelled: false, error: 'no_qr'};
  }

  return {cancelled: false, data: qrValue.trim()};
};

const normalizeImagePath = uri => {
  if (!uri) {
    return '';
  }
  if (Platform.OS === 'android') {
    return uri;
  }
  if (uri.startsWith('file://')) {
    return uri.replace('file://', '');
  }
  return uri;
};
