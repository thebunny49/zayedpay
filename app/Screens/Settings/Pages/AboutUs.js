import React, {useContext, useEffect, useRef} from 'react';
import {
  SafeAreaView,
  Text,
  View,
  ScrollView,
  Animated,
  ActivityIndicator,
} from 'react-native';
import {Colors} from '../../../Global/Theme/Colors';
import themeContext from '../../../Global/Theme/themeContext';
import {Images} from '../../../assets/Images/Images';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {WalletConstants} from '../../../config/Wallet/WalletConstants';
import AppHeader from '../../../Global/Components/AppHeader';

const AboutUs = props => {
  //theme config
  const theme = useContext(themeContext);

  const [loader, setLoader] = React.useState(false);
  const [content, setContent] = React.useState('');

  const fadeAni = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    getAboutUs();
  }, []);
  useEffect(() => {
    Animated.sequence([
      Animated.loop(
        Animated.sequence([
          Animated.timing(fadeAni, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(fadeAni, {
            toValue: 0.5,
            duration: 2000,
            useNativeDriver: true,
          }),
        ]),
      ),
    ]).start();
  }, [fadeAni]);

  const getAboutUs = () => {
    const val =
      'FXST Wallet offers a comprehensive suite of functions, including sending and receiving assets for various cryptocurrencies, importing and exporting web3 wallets, and managing assets with customizable coin lists. With support for Dapps, swapping tokens, and robust security options, its a versatile solution for digital asset management.';
    setContent(val?.replace(/(<([^>]+)>)/gi, ''));
  };

  return (
    <>
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: Colors.PRIMARY,
        }}
      />

      <AppHeader name={'About Us'} leftImage={'back'} />
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: theme.background,
        }}>
        <ScrollView>
          <View style={{}}>
            <View
              style={{
                backgroundColor: theme.PrimaryCardColor,
              }}>
              <Animated.Image
                style={{
                  width: 250,
                  opacity: fadeAni,
                  height: 250,
                  borderRadius: 20,
                  alignSelf: 'center',
                  resizeMode: 'contain',
                  marginTop: 10,
                }}
                source={Images.currentLogo}
              />
              <View style={{marginTop: 10}} />
            </View>

            {loader ? (
              <ActivityIndicator color={theme.text} size="large" />
            ) : (
              <View style={{marginHorizontal: 20}}>
                <View
                  style={{
                    marginTop: 20,
                  }}>
                  <Text
                    style={{
                      fontFamily: Fonts.semiBold,
                      color: Colors.GREY,
                      fontSize: 16,
                      textAlign: 'center',
                    }}>
                    {content}
                  </Text>
                </View>
                <Text
                  style={{
                    fontFamily: Fonts.semiBold,
                    color: Colors.GREY,
                    fontSize: 12,
                    marginTop: 20,
                    alignSelf: 'center',
                  }}>
                  App Version
                </Text>
                <Text
                  style={{
                    fontFamily: Fonts.semiBold,
                    color: Colors.GREY,
                    fontSize: 12,
                    marginTop: 5,
                    alignSelf: 'center',
                  }}>
                  {WalletConstants.version}
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
};

export default AboutUs;
