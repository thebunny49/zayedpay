import React, {useContext, useMemo} from 'react';
import {
  SafeAreaView,
  Text,
  View,
  ScrollView,
  Image,
} from 'react-native';
import {Colors} from '../../../Global/Theme/Colors';
import themeContext from '../../../Global/Theme/themeContext';
import {Images} from '../../../assets/Images/Images';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {WalletConstants} from '../../../config/Wallet/WalletConstants';
import AppMainHeader from '../../../Global/Components/AppMainHeader';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';

const AboutUs = () => {
  const theme = useContext(themeContext);
  const aboutContent = useMemo(
    () =>
      `ZayedPay is a secure and user-friendly digital wallet platform built to simplify how users manage crypto assets. It supports sending and receiving tokens, importing and exporting web3 wallets, and organizing portfolios with customizable coin lists. With Dapp integration, token swaps, and advanced security features, ZayedPay delivers a reliable all-in-one experience for digital asset management.`,
    [],
  );

  const features = useMemo(
    () => [
      {
        title: 'Multi-chain asset management',
        icon: 'shield-checkmark-outline',
      },
      {
        title: 'Secure send and receive flow',
        icon: 'paper-plane-outline',
      },
      {
        title: 'Web3 wallet import and export',
        icon: 'arrow-up-outline',
      },
      {
        title: 'Built-in Dapp browsing support',
        icon: 'globe-outline',
      },
      {
        title: 'Fast token swap experience',
        icon: 'swap-horizontal-outline',
      },
    ],
    [],
  );

  return (
    <>
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: Colors.PRIMARY,
        }}
      />
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: theme.background,
        }}>
        <AppMainHeader name={'About Us'} leftImage={'backMain'} />
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{marginHorizontal: 16, paddingBottom: 24}}>
            <View
              style={{
                marginTop: 10,
                backgroundColor: theme.PrimaryCardColor,
                borderRadius: 20,
                paddingVertical: 20,
                paddingHorizontal: 16,
                alignItems: 'center',
                elevation: 1,
                shadowColor: Colors.GREY,
                shadowOffset: {width: 0, height: 2},
                shadowOpacity: 0.2,
                shadowRadius: 6,
              }}>
              <Image
                style={{
                  width: 70,
                  height: 70,
                  resizeMode: 'contain',
                }}
                source={Images.currentLogo}
              />
              <Text
                style={{
                  marginTop: 14,
                  fontFamily: Fonts.Bold,
                  color: theme.text,
                  fontSize: 34,
                }}>
                ZayedPay
              </Text>
              <Text
                style={{
                  marginTop: 6,
                  fontFamily: Fonts.Medium,
                  color: Colors.PRIMARY,
                  fontSize: 10,
                  letterSpacing: 1.5,
                }}>
                SECURE MULTI-CHAIN WALLET
              </Text>
              <Text
                style={{
                  marginTop: 8,
                  fontFamily: Fonts.Medium,
                  color: theme.greenText,
                  fontSize: 14,
                  textAlign: 'center',
                  lineHeight: 21,
                }}>
                Next-generation wallet for crypto and Web3 users
              </Text>
            </View>

            <View
              style={{
                marginTop: 18,
                backgroundColor: theme.PrimaryCardColor,
                borderRadius: 16,
                padding: 16,
                elevation: 1,
                shadowColor: Colors.GREY,
                shadowOffset: {width: 0, height: 2},
                shadowOpacity: 0.18,
                shadowRadius: 5,
              }}>
              <Text
                style={{
                  fontFamily: Fonts.semiBold,
                  color: theme.text,
                  fontSize: 24,
                }}>
                Our Mission
              </Text>
              <Text
                style={{
                  marginTop: 10,
                  fontFamily: Fonts.Medium,
                  color: theme.greenText,
                  fontSize: 16,
                  lineHeight: 24,
                }}>
                {aboutContent}
              </Text>
            </View>

            <View style={{marginTop: 18}}>
              <Text
                style={{
                  fontFamily: Fonts.semiBold,
                  color: theme.text,
                  fontSize: 28,
                  marginHorizontal: 2,
                }}>
                Key Features
              </Text>
              {features.map(item => (
                <Text
                  key={item.title}
                  style={{
                    marginTop: 12,
                    backgroundColor: theme.PrimaryCardColor,
                    borderRadius: 12,
                    paddingVertical: 14,
                    paddingHorizontal: 14,
                    fontFamily: Fonts.Medium,
                    color: theme.text,
                    fontSize: 15,
                  }}>
                  <Icon
                    type={AppIcons.Ionicons}
                    name={item.icon}
                    size={17}
                    color={Colors.PRIMARY}
                  />{' '}
                  {item.title}
                </Text>
              ))}
            </View>

            <Text
              style={{
                marginTop: 26,
                fontFamily: Fonts.Medium,
                color: Colors.GREY,
                fontSize: 10,
                textAlign: 'center',
              }}>
              Version {WalletConstants.version} - Built for the Decentralized Web
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
};

export default AboutUs;
