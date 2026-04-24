import React, {memo, useCallback, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableWithoutFeedback,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {Colors} from '../../../Global/Theme/Colors';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {CurrencyImages} from '../../../assets/Images/CurrencyImages';
import isEmpty from '../../../Global/Helper/isEmpty';
//redux
import {useDispatch, useSelector} from 'react-redux';
import {
  addCurrencyDetails,
  addWallet,
} from '../../../Redux/Actions/walletDetailsAction';
import {updateObjectProperty} from '../../../Global/Helper/HelperJSFunc';
import {WalletConstants} from '../../../config/Wallet/WalletConstants';
import {getCustomTokenNetworks} from '../../../BlockChainActions/Wallet';

const HomeCurrencyList = props => {
  const {
    filterdData,
    onScroll,
    refreshing,
    onRefresh,
    defaultCurrency,
    navigation,
    theme,
    loader,
  } = props;
  //redux
  const dispatch = useDispatch();
  const setWalletDetailsinRedux = item => dispatch(addCurrencyDetails(item));
  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndexRedux = useSelector(
    state => state.walletIndexReducer.index,
  );

  const keyExtractor = useCallback((item, index) => index.toString(), []);

  const deleteItem = (tokenItem, index) => {
    walletList[selectedWalletIndexRedux]?.map((item, index) => {
      if (
        item?.currencySymbol == tokenItem?.currencySymbol &&
        item?.contractAddress == tokenItem?.contractAddress
      ) {
        let newArray = updateObjectProperty(
          walletList,
          selectedWalletIndexRedux,
          index,
          'enabledStatus',
          false,
        );
        dispatch(addWallet(newArray));
        global.homeListLoader = true;
      }
    });
  };

  const CardSkeleton = () => {
    return (
      <View
        style={{
          backgroundColor: Colors.GREY,
          borderRadius: 5,
          padding: 4,
          width: 30,
          marginTop: 3,
        }}></View>
    );
  };

  const renderItem = ({item, index}, onClick) => {
    let fiatVals =
      !isEmpty(item?.fiatVal) || !isNaN(item?.fiatVal)
        ? parseFloat(item?.fiatVal).toFixed(2)
        : '0';
    return (
      <TouchableWithoutFeedback
        onPress={() => {
          setWalletDetailsinRedux(item);
          navigation.navigate('WalletHistory');
        }}>
        <View style={styles.assetCard}>
          <View style={styles.assetIconWrap}>
            {CurrencyImages(
              item?.imgUrl == '' ? '' : WalletConstants.apiURl + '/' + item?.imgUrl,
              item?.tokenType,
              item?.currencySymbol,
            )}
          </View>

          <View style={styles.assetInfo}>
            <Text style={[styles.assetName, {color: theme.text}]}>
              {item.currencyName?.length > 14
                ? item.currencyName?.slice(0, 14) + '...'
                : item.currencyName || item.currencySymbol}
            </Text>
            <Text style={styles.assetSub}>
              {!isEmpty(item?.balance)
                ? item.currencySymbol == 'BTC'
                  ? item.balance?.toFixed(4)
                  : item.currencySymbol == 'ETH'
                  ? item.balance?.toFixed(4)
                  : item.balance?.toFixed(2)
                : '0.00'}{' '}
              {item.currencySymbol}
            </Text>
          </View>

          <View style={styles.assetRight}>
            {loader ? (
              <CardSkeleton />
            ) : (
              <Text style={[styles.assetAmount, {color: theme.text}]}>
                {defaultCurrency}
                {!isEmpty(item.balance * parseFloat(item?.fiatVal))
                  ? (item.balance * parseFloat(item?.fiatVal)).toFixed(2)
                  : !isNaN(item.balance * parseFloat(item?.fiatVal))
                  ? (item.balance * parseFloat(item?.fiatVal)).toFixed(2)
                  : '0.00'}
              </Text>
            )}
            <Text
              style={[
                styles.assetChange,
                {color: !isEmpty(item.change) && item.change > 0 ? Colors.GREEN : Colors.RED},
              ]}>
              {!isEmpty(item.change) ? `${item.change > 0 ? '+~' : '-~'} ${Math.abs(item.change)}%` : '~ 0%'}
            </Text>
          </View>
        </View>
      </TouchableWithoutFeedback>
    );
  };

  const renderFooter = () => {
    return (
      <View>
        <View style={{alignSelf: 'center'}}>
          {global.homeListLoader == true ? (
            <ActivityIndicator size={25} color={Colors.PRIMARY} />
          ) : null}
        </View>
        <TouchableOpacity
          onPress={() => {
            navigation.navigate('AddCustomToken');
          }}
          style={{
            alignSelf: 'center',
            marginHorizontal: 20,
            marginTop: 10,
          }}>
          <Text
            style={{fontFamily: Fonts.semiBold, color: theme.text, fontSize: 12}}>
            + Import Custom Token
          </Text>
        </TouchableOpacity>

        <View style={{marginBottom: 100}}></View>
      </View>
    );
  };

  return (
    <FlatList
      data={!isEmpty(filterdData) ? filterdData : ''}
      renderItem={v =>
        renderItem(v, () => {
          deleteItem(v?.item, v?.index);
        })
      }
      keyExtractor={keyExtractor}
      ListFooterComponent={renderFooter}
      scrollEnabled={true}
      nestedScrollEnabled={true}
      showsVerticalScrollIndicator={false}
      initialNumToRender={10}
      maxToRenderPerBatch={5}
      updateCellsBatchingPeriod={30}
      removeClippedSubviews={false}
      scrollEventThrottle={5}
      onScroll={onScroll}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          progressBackgroundColor={theme.primary}
          colors={[Colors.WHITE]}
        />
      }
    />
  );
};

export default memo(HomeCurrencyList);

const styles = StyleSheet.create({
  assetCard: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 14,
    marginHorizontal: 10,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  assetIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    overflow: 'hidden',
  },
  assetInfo: {flex: 1},
  assetName: {fontFamily: Fonts.Bold, fontSize: 16},
  assetSub: {marginTop: 2, fontFamily: Fonts.Medium, color: '#6B7280', fontSize: 13},
  assetRight: {alignItems: 'flex-end'},
  assetAmount: {fontFamily: Fonts.Bold, fontSize: 16},
  assetChange: {marginTop: 2, fontFamily: Fonts.semiBold, fontSize: 13},
});
