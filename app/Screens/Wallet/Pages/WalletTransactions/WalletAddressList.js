import React, {useContext, useState, useEffect} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  StyleSheet,
  ScrollView,
  Platform,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import {useSelector, useDispatch} from 'react-redux';
import AppHeader from '../../../../Global/Components/AppHeader';
import AppTouchable from '../../../../Global/Components/AppTouchable';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import isEmpty from '../../../../Global/Helper/isEmpty';
const WalletAddressList = props => {
  const tokenType = props?.route?.params?.tokenType;
  const walletaddress = props?.route?.params?.walletaddress;
  //redux
  const dispatch = useDispatch();
  const walletList = useSelector(state => state.walletReducer.walletList);

  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);

  // Function to filter only BEP20 objects
  const filterTokenBasedWallets = array => {
    return array.flatMap(innerArray => {
      return innerArray.filter(item => item.tokenType === tokenType);
    });
  };
  const filteredTokenBasedWallets = filterTokenBasedWallets(walletList);

  const filterUniqueAddresses = array => {
    const uniqueAddresses = [];
    return array?.filter(item => {
      const addressIndex = uniqueAddresses?.indexOf(item.walletaddress);
      if (addressIndex === -1 && item?.walletaddress != walletaddress) {
        uniqueAddresses.push(item?.walletaddress);
        return true;
      }

      return false;
    });
  };

  const filteredArray = filterUniqueAddresses(filteredTokenBasedWallets);
  console.log(walletaddress);
  return (
    <SafeAreaView style={style.container}>
      <AppHeader name={'Address Book'} leftImage={'back'} />
      {!isEmpty(filteredArray) ? (
        <FlatList
          showsVerticalScrollIndicator={false}
          data={filteredArray}
          renderItem={({item, index}) => (
            <View style={{flex: 1}}>
              <AppTouchable
                onPress={() => {
                  props.navigation.navigate('WalletSend', {
                    walletaddress: item.walletaddress,
                  });
                }}
                style={{borderRadius: 10, overflow: 'hidden', marginTop: 20}}>
                <View
                  style={{
                    marginHorizontal: 15,
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: theme.cardBackground,
                    paddingHorizontal: 5,
                    paddingVertical: 5,
                    borderRadius: 10,
                    elevation: 1,
                  }}>
                  <View>
                    <Text
                      style={{
                        fontFamily: Fonts.semiBold,
                        color: theme.text,
                        fontSize: 14,
                      }}>
                      {item.walletName.slice(0, 19) +
                        item.walletName.slice(20, 21)}
                    </Text>
                    {tokenType == item.tokenType && (
                      <Text
                        style={{
                          fontFamily: Fonts.semiBold,
                          color: Colors.LIGHTGREY,
                          fontSize: 14,
                        }}>
                        {item.walletaddress.slice(0, 10) +
                          '...' +
                          item.walletaddress.substr(
                            item.walletaddress.length - 15,
                          )}
                      </Text>
                    )}
                  </View>
                </View>
              </AppTouchable>
            </View>
          )}
        />
      ) : (
        <View style={{marginTop: 60}}>
          <Text
            style={{
              fontFamily: Fonts.semiBold,
              color: theme.text,
              fontSize: 14,
              textAlign: 'center',
            }}>
            No Address Found!
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
};
export default WalletAddressList;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    invalidPhraseTxt: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: 'red',
      alignSelf: 'flex-start',
    },
  });
