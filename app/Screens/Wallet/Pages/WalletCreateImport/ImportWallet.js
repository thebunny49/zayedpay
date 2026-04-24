import React, {useContext} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  TouchableWithoutFeedback,
  StyleSheet,
  ScrollView,
  BackHandler,
  ActivityIndicator,
  StatusBar,
  Image,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {useDispatch} from 'react-redux';
import {importWallet} from '../../../../Redux/Actions/importWalletAction';
import {useFocusEffect} from '@react-navigation/native';
import {Colors} from '../../../../Global/Theme/Colors';
import {Images} from '../../../../assets/Images/Images';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppHeader from '../../../../Global/Components/AppHeader';
import {CurrencyImages} from '../../../../assets/Images/CurrencyImages';
import {importWalletList} from '../../../../BlockChainActions/WalletDatas';

const ImportWallet = props => {
  //redux
  const dispatch = useDispatch();
  const setImportDetailsRedux = item => dispatch(importWallet(item));

  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);

  const routes = props.navigation.getState()?.routes;
  const prevRoute = routes[routes.length - 2];

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        if (prevRoute?.name == 'CreateWallet') {
          props.navigation.navigate('CreateWallet');
          return true;
        } else {
          props.navigation.navigate('Onboarding');
          return true;
        }
      };
      // Add Event Listener for hardwareBackPress
      BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => {
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, []),
  );

  const nav = (tokenType, currencySymbol, evmType) => {
    setImportDetailsRedux({
      currency: currencySymbol,
      tokenType: tokenType,
      evmType: evmType,
    });

    if (tokenType != 'MultiCoinToken') {
      props.navigation.push('ImportWalletTab');
    } else {
      props.navigation.push('ImportMultiCoinWallet');
    }
  };

  return (
    <SafeAreaView style={style.container}>
      {/* <StatusBar
        translucent
        barStyle={theme?.theme == 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={theme.background}
      /> */}
      <View style={{marginTop: 10}} />
      <AppHeader
        name={'Import Wallet'}
        leftImage={
          prevRoute?.name == 'CreateWallet'
            ? 'importWalletBackAfterCreate'
            : 'importWalletBackInitial'
        }
      />

      <View style={style.cardContainer}>
        <View style={{marginTop: 15}} />
        <TouchableWithoutFeedback
          onPress={() => {
            nav('MultiCoinToken', 'MultiCoin');
          }}>
          <View style={style.flex}>
            <Image
              source={Images.currentLogo}
              style={{
                width: 30,
                height: 30,
                backgroundColor: Colors.WHITE,
                borderRadius: 20,
                marginHorizontal: 20,
              }}
            />
            <Text style={style.multiTxt}>Multi-Coin Wallet</Text>
          </View>
        </TouchableWithoutFeedback>
        <View style={{marginTop: 15}} />
      </View>

      {importWalletList?.length == 0 ? (
        <View
          style={{flex: 0.7, alignSelf: 'center', justifyContent: 'center'}}>
          <ActivityIndicator size="large" color={Colors.PRIMARY} />
        </View>
      ) : (
        <ScrollView>
          <View style={style.cardContainer}>
            {importWalletList?.map((item, i) => {
              return (
                <TouchableWithoutFeedback
                  key={item._id}
                  onPress={() => {
                    nav(item.tokenType, item.currencySymbol, item?.evmType);
                  }}>
                  <View>
                    <View
                      style={{
                        backgroundColor:
                          theme?.theme == 'dark'
                            ? theme.PrimaryCardColor
                            : theme.background,
                        borderRadius: 5,
                        elevation: 1,
                        shadowColor: Colors.GREY,
                        shadowOffset: {width: 0, height: 2},
                        marginBottom: 10,
                        flexDirection: 'row',
                        alignItems: 'center',
                        paddingHorizontal: 5,
                        paddingVertical: 10,
                        marginHorizontal: 20,
                        marginTop: 2,
                      }}>
                      <View
                        style={{
                          backgroundColor: Colors.GREY,
                          borderRadius: 50,
                          alignSelf: 'center',
                          justifyContent: 'center',
                          alignItems: 'center',
                          width: 40,
                          height: 40,
                        }}>
                        {CurrencyImages(item?.imgUrl, item?.tokenType)}
                      </View>
                      <Text style={style.currencyName}>
                        {item.currencyName}
                      </Text>
                    </View>
                  </View>
                </TouchableWithoutFeedback>
              );
            })}
            <View style={{marginTop: 5}} />
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default ImportWallet;
const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    multiTxt: {
      fontFamily: Fonts.semiBold,
      fontSize: 16,
      marginHorizontal: 5,
      alignSelf: 'center',
      color: theme.text,
    },
    cardView: {
      flexDirection: 'row',
      marginTop: '8%',
    },
    currencyName: {
      fontFamily: Fonts.semiBold,
      fontSize: 16,
      alignSelf: 'center',
      marginHorizontal: 20,
      color: theme.text,
    },
    flex: {
      flexDirection: 'row',
    },
    logoStyle: {
      width: 30,
      height: 30,
      borderRadius: 20,
    },
    cardContainer: {
      borderColor: 'transparent',
      marginTop: 20,
    },
  });
