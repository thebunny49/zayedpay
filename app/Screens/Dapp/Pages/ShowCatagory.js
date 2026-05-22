import React, {useContext, useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  AppState,
  BackHandler,
  StatusBar,
  Animated,
  ActivityIndicator,
  FlatList,
  Dimensions,
  StyleSheet,
  ScrollView,
  Image,
} from 'react-native';
import themeContext from '../../../Global/Theme/themeContext';
import {DappLists} from '../../../BlockChainActions/WalletDatas';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {Colors} from '../../../Global/Theme/Colors';
import {Images} from '../../../assets/Images/Images';
import AppHeader from '../../../Global/Components/AppHeader';
import AppTouchable from '../../../Global/Components/AppTouchable';
import {dappWeb} from '../../../Redux/Actions/dappWebAction';
import {useDispatch} from 'react-redux';
import {SvgUri} from 'react-native-svg';
import {WalletConstants} from '../../../config/Wallet/WalletConstants';

const ShowCatagory = props => {
  const theme = useContext(themeContext);
  const style = styles(theme);
  const dispatch = useDispatch();
  const {categoryId, Dapplist} = props?.route?.params;

  const formSvgUrl = (urls, item) => {
    const url = urls + '/images/' + item;
    return item?.appimage?.includes('.svg') ? (
      <>
        <SvgUri width="24" height="24" uri={url} />
      </>
    ) : (
      <Image
        resizeMode="stretch"
        style={{width: 40, height: 40, borderRadius: 30}}
        source={{
          uri: url,
        }}
      />
    );
  };

  const renderItem = ({item, index}) => {
    return (
      <View
        style={{
          backgroundColor: theme.background,
          padding: 3,
          marginHorizontal: 12,
          marginTop: 5,
          borderRadius: 15,
        }}>
        <AppTouchable
          onPress={() => {
            dispatch(
              dappWeb({
                status: 'true',
                item: item,
              }),
            );
            props.navigation.navigate('Web3Browser');
          }}
          style={{borderRadius: 15, overflow: 'hidden'}}>
          <View style={{marginHorizontal: 15}}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 10,
              }}>
              {formSvgUrl(WalletConstants.apiURl, item?.appimage)}
              <View style={{marginHorizontal: 10}}>
                <Text
                  style={{
                    fontFamily: Fonts.Medium,
                    fontSize: 12,
                    color: theme.text,
                  }}>
                  {item.title}
                </Text>
                <Text
                  style={{
                    fontFamily: Fonts.Regular,
                    fontSize: 12,
                    color: theme.greenText,
                    marginTop: 5,
                    maxWidth: '95%',
                  }}>
                  {item.description}
                </Text>
              </View>
            </View>
            <View style={{marginTop: 10}} />
          </View>
        </AppTouchable>
      </View>
    );
  };

  const renderItemWithCategory = ({item}) => (
    <View>
      <AppHeader name={item.categoryName} leftImage={'back'} />
      <View style={{marginTop: 5}} />
      <View
        style={{
          padding: 8,
          backgroundColor: theme.PrimaryCardColor,
          borderRadius: 20,
          alignItems: 'center',
          justifyContent: 'center',
          marginHorizontal: 12,
        }}>
        <FlatList
          data={item.dapps}
          renderItem={renderItem}
          keyExtractor={(item, index) => index.toString()}
        />
      </View>
    </View>
  );

  // console.log(filteredList, 'filteredList+++');

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.background,
      }}>
      <FlatList
        data={Dapplist}
        renderItem={renderItemWithCategory}
        keyExtractor={(item, index) => index.toString()}
      />
    </SafeAreaView>
  );
};

export default ShowCatagory;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      marginTop: 20,
    },
    item: {
      backgroundColor: '#f9c2ff',
      padding: 30,
      marginVertical: 8,
      marginHorizontal: 16,
    },
    category: {
      fontSize: 16,
      fontFamily: Fonts.Medium,
      textAlign: 'center',
      color: theme.text,
      marginTop: 10,
    },
  });
