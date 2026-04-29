import React, {useEffect, useRef, useState} from 'react';
import {View, Text, ImageBackground, Pressable, StyleSheet, Image, Animated} from 'react-native';
import {Colors} from '../../../../Global/Theme/Colors';
import {useNavigation} from '@react-navigation/native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import {Images} from '../../../../assets/Images/Images';
import {windowHeight, windowWidth} from '../../../../Global/Helper/HelperJSFunc';

const CreateWallet2 = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [isImportPopupOpen, setIsImportPopupOpen] = useState(false);
  const sheetSlide = useRef(new Animated.Value(64)).current;

  const openImportPopup = () => {
    setIsImportPopupOpen(true);
  };

  const closeImportPopup = () => {
    setIsImportPopupOpen(false);
  };

  const goImportWallet = () => {
    setIsImportPopupOpen(false);
    navigation.push('ImportWallet2');
  };

  useEffect(() => {
    sheetSlide.setValue(64);
    Animated.timing(sheetSlide, {
      toValue: 0,
      duration: 260,
      useNativeDriver: true,
    }).start();
  }, [isImportPopupOpen, sheetSlide]);

  const openGoogleInBrowser = () => {
    const url = 'https://www.google.com';
    Linking.openURL(url).catch(e => console.log('openGoogleInBrowser', e));
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <ImageBackground source={Images?.Onboard_img2} style={styles.background} resizeMode="cover">
        <View style={styles.lightOverlay} />
        <View pointerEvents="none" style={styles.blurBackdrop}>
          <ImageBackground
            source={Images?.Onboard_img2}
            style={styles.blurImage}
            resizeMode="cover"
            blurRadius={18}
          />
          <View style={styles.blurTint} />
        </View>

        {!isImportPopupOpen ? (
          <View style={styles.logoArea}>
            <Image source={Images.logo} style={styles.centerLogo} resizeMode="contain" blurRadius={1.2} />
          </View>
        ) : null}

        <View style={styles.contentContainer}>
          <Animated.View style={{transform: [{translateY: sheetSlide}]}}>
            {!isImportPopupOpen ? (
              <View style={[styles.popupCard, {paddingBottom: 20 + insets.bottom}]}>
              <Text style={styles.title}>
                Welcome to <Text style={styles.brandBlue}>ZayedPay</Text>
              </Text>
              <Text style={styles.subtitle}>
                Buy & Sell <Text style={styles.brandBlue}>Instantly!</Text>
              </Text>
              <Text style={styles.description}>
                Use our swapper to safely swap tokens at the best prives, instantly.
              </Text>

              <Pressable
                style={styles.primaryButton}
                onPress={() => {
                  navigation.push('CopyPharse2');
                }}>
                <View style={styles.primaryButtonGradient}>
                  <Text style={styles.primaryButtonText}>Create New Wallet</Text>
                </View>
              </Pressable>

              <Pressable style={styles.secondaryButton} onPress={openImportPopup}>
                <Text style={styles.secondaryButtonText}>Already Have a Wallet</Text>
                <Text style={styles.arrow}>↗</Text>
              </Pressable>
              </View>
            ) : (
              <>
                <Pressable style={styles.closeButton} onPress={closeImportPopup}>
                <Text style={styles.closeText}>×</Text>
              </Pressable>

                <View style={[styles.importPopupCard, {paddingBottom: 16 + insets.bottom}]}>
                <Pressable
                  style={styles.optionRow}
                  onPress={() => {
                    openGoogleInBrowser();
                  }}>
                  <View style={styles.optionIconCircle}>
                    <Image source={Images.logo} style={styles.optionIconImage} resizeMode="contain" />
                  </View>
                  <View style={styles.optionTextWrap}>
                    <Text style={styles.optionTitle}>Sign in With Zayedpay</Text>
                    <Text style={styles.optionSubtitle}>Easy step to make a new wallet</Text>
                  </View>
                  <View style={styles.optionArrowBox}>
                    <Text style={styles.optionArrow}>↗</Text>
                  </View>
                </Pressable>

                <Pressable
                  style={styles.optionRow}
                  onPress={goImportWallet}>
                  <View style={styles.optionIconCircle}>
                    <Text style={styles.optionWalletIcon}>w</Text>
                  </View>
                  <View style={styles.optionTextWrap}>
                    <Text style={styles.optionTitle}>Import Wallet</Text>
                    <Text style={styles.optionSubtitle}>Just sync and go!</Text>
                  </View>
                  <View style={styles.optionArrowBox}>
                    <Text style={styles.optionArrow}>↗</Text>
                  </View>
                </Pressable>
                </View>
              </>
            )}
          </Animated.View>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
};

export default CreateWallet2;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: '#ECECEC',
  },
  background: {
    height: windowHeight,
    width: windowWidth,
    justifyContent: 'flex-end',
  },
  lightOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#ECECEC',
  },
  logoArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 80,
  },
  centerLogo: {
    width: 140,
    height: 140,
    opacity: 0.92,
  },
  contentContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
  },
  blurBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  blurImage: {
    ...StyleSheet.absoluteFillObject,
  },
  blurTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  popupCard: {
    backgroundColor: 'white',
    borderColor: '#DCDDE1',
    borderWidth: 1,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 26,
    paddingTop: 28,
    paddingBottom: 28,
    marginHorizontal: 8,
  },
  title: {
    textAlign: 'center',
    fontFamily: Fonts.Medium,
    fontSize: 44 / 2,
    lineHeight: 56 / 2,
    color: '#1A1A1A',
  },
  brandBlue: {
    color: '#2D8FD8',
    fontFamily: Fonts.Bold,
  },
  subtitle: {
    marginTop: 8,
    textAlign: 'center',
    fontFamily: Fonts.Bold,
    fontSize: 22 / 2 * 2,
    lineHeight: 52 / 2,
    color: '#1A1A1A',
  },
  description: {
    marginTop: 12,
    textAlign: 'center',
    color: '#8A8F9D',
    fontFamily: Fonts.Medium,
    fontSize: 31 / 2,
    lineHeight: 43 / 2,
    paddingHorizontal: 8,
  },
  primaryButton: {
    marginTop: 24,
    height: 58,
    borderRadius: 29,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0,
    overflow: 'hidden',
  },
  primaryButtonGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0459BA',
  },
  primaryButtonText: {
    color: Colors.WHITE,
    fontFamily: Fonts.Medium,
    fontSize: 31 / 2,
  },
  secondaryButton: {
    marginTop: 18,
    height: 58,
    borderRadius: 29,
    borderWidth: 1.2,
    borderColor: '#1B1B1D',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  secondaryButtonText: {
    color: '#1A1A1A',
    fontFamily: Fonts.Medium,
    fontSize: 32 / 2,
    marginRight: 10,
  },
  arrow: {
    color: '#1A1A1A',
    fontSize: 24,
    marginTop: -4,
  },
  closeButton: {
    alignSelf: 'center',
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#D0D0D0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
  },
  closeText: {
    fontSize: 32,
    color: '#7B7B7B',
    lineHeight: 34,
    marginTop: -2,
  },
  importPopupCard: {
    backgroundColor: '#F8F8F8',
    borderColor: '#DFDFE3',
    borderWidth: 1,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 16,
    paddingTop: 36,
    paddingBottom: 24,
    marginHorizontal: 14,
  },
  optionRow: {
    backgroundColor: Colors.WHITE,
    borderRadius: 20,
    borderColor: '#CFE9F4',
    borderWidth: 1.3,
    minHeight: 108,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  optionIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1675D1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  optionIconImage: {
    width: 20,
    height: 20,
  },
  optionWalletIcon: {
    color: Colors.WHITE,
    fontFamily: Fonts.Bold,
    fontSize: 15,
  },
  optionTextWrap: {
    flex: 1,
  },
  optionTitle: {
    color: '#1A1A1A',
    fontFamily: Fonts.Medium,
    fontSize: 17,
    lineHeight: 23,
  },
  optionSubtitle: {
    color: '#848A95',
    fontFamily: Fonts.Medium,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 3,
  },
  optionArrowBox: {
    width: 34,
    height: 34,
    borderRadius: 7,
    backgroundColor: '#F4F4F4',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E7E7E7',
  },
  optionArrow: {
    color: '#323232',
    fontSize: 24,
    marginTop: -3,
  },
});
