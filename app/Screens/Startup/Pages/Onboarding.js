import React, {useContext, useState, useEffect} from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StatusBar,
  Dimensions,
  TouchableWithoutFeedback,
  BackHandler,
  ImageBackground,
  ScrollView,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useFocusEffect} from '@react-navigation/native';
import themeContext from '../../../Global/Theme/themeContext';
import AppButton from '../../../Global/Components/AppButton';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {useSelector} from 'react-redux';
import {Images} from '../../../assets/Images/Images';
import {Colors} from '../../../Global/Theme/Colors';
import {AppIcons} from '../../../Global/Components/AppIcons';
import {windowHeight, windowWidth} from '../../../Global/Helper/HelperJSFunc';
import {BannerImageApi} from '../../../api/Actions';
import {WalletConstants} from '../../../config/Wallet/WalletConstants';

const Onboarding = ({}) => {
  //theme config
  const theme = useContext(themeContext);
  const navigation = useNavigation();
  const [passwordLength, setPassword] = React.useState(0);
  const win = Dimensions.get('window');
  const ratio = win.width / 836;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [bannerdata, setBannerData] = useState([]);
  const passcodeStatus = useSelector(state => state.passcodeReducer.passcode);

  useEffect(() => {
    const interval = setInterval(() => {
      if (currentIndex == bannerdata?.length - 1) {
        setCurrentIndex(0);
      } else {
        const nextNumber = currentIndex + 1;
        setCurrentIndex(nextNumber);
      }
    }, 4000); // Change interval as needed (in milliseconds)

    return () => {
      clearInterval(interval);
    };
  }, [currentIndex]);

  useFocusEffect(
    React?.useCallback(() => {
      getPasscodeStatus();
    }, []),
  );

  //get passcode status
  const getPasscodeStatus = () => {
    if (passcodeStatus.length != 0) {
      setPassword(1);
    } else {
      setPassword(0);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      BannerImageCall();
      return () => {};
    }, []),
  );

  const BannerImageCall = async () => {
    try {
      const {status, data} = await BannerImageApi();
      if (status) {
        // console.log(data, 'data for BannerImageCall');
        setBannerData(data);
      }
    } catch (e) {
      console.log(e, 'err on BannerImageCall');
    }
  };
  return (
    <SafeAreaView style={{flex: 1, backgroundColor: theme.background}}>
      <ImageBackground
        source={{
          uri: `${WalletConstants.apiURl}/logo/${bannerdata[currentIndex]?.bannerlogo}`,
        }}
        style={{
          height: windowHeight,
          width: windowWidth,
        }}
        resizeMode="cover">
        <View
          style={{
            height: windowHeight * 0.87,
            width: '100%',
            justifyContent: 'flex-end',
          }}>
          <View
            style={{
              justifyContent: 'center',
              alignSelf: 'center',
              width: '70%',
            }}>
            <Text
              style={{
                fontFamily: Fonts.Medium,
                color: theme.text,
                fontSize: 30,
                textAlign: 'center',
              }}>
              {bannerdata[currentIndex]?.title}
            </Text>
          </View>
          <View style={{backgroundColor: 'transparent'}}>
            <Text
              style={{
                fontFamily: Fonts.Regular,
                color: Colors?.BLACK, //'#6B7390',
                fontSize: 16,
                textAlign: 'center',
                marginHorizontal: 25,
                marginTop: 25,
              }}>
              {bannerdata[currentIndex]?.description}
            </Text>
            <View
              style={{
                alignSelf: 'center',
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: 25,
              }}>
              <AppButton
                borderRadius={25}
                marginBottom={5}
                marginTop={10}
                alignSelf={'center'}
                elevation={5}
                fontSize={14}
                width={windowWidth * 0.22}
                fontColor={Colors?.WHITE}
                backgroundColor={Colors.PRIMARY}
                fontFamily={Fonts.Medium}
                height={45}
                marginStartText={20}
                righticon={true}
                icontype={AppIcons.EvilIcons}
                icon={'chevron-right'}
                iconcolor={Colors?.WHITE}
                isize={35}
                rightposition={5}
                value={'Next'}
                onPress={() => {
                  navigation.navigate('Onboarding2');
                }}
              />
              <TouchableWithoutFeedback
                onPress={() => {
                  if (passwordLength == 0) {
                    navigation.navigate('SetPasscode', {
                      page: 'ImportWallet',
                    });
                  } else {
                    navigation.navigate('ImportWallet');
                  }
                }}>
                <Text
                  style={{
                    marginTop: 10,
                    fontFamily: Fonts.semiBold,
                    fontSize: 14,
                    textAlign: 'center',
                    color: Colors?.PRIMARY,
                  }}>
                  Skip
                </Text>
              </TouchableWithoutFeedback>
            </View>
          </View>
        </View>
        {/* </ScrollView> */}
      </ImageBackground>
    </SafeAreaView>
  );
};

export default Onboarding;
