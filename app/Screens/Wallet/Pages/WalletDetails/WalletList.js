import React, {useContext, useState} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  StyleSheet,
  Image,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {Images} from '../../../../assets/Images/Images';
import {Colors} from '../../../../Global/Theme/Colors';
import {useFocusEffect} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {addWalletName} from '../../../../Redux/Actions/walletNameEditAction';
import AppHeader from '../../../../Global/Components/AppHeader';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import AppLoader from '../../../../Global/Components/AppLoader';
import {setWalletIndex} from '../../../../Redux/Actions/walletDetailsAction';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {selectedCurrencyList} from '../../../../Redux/Actions/selectedcurrencyListAction';
import {getBalance} from '../../../../BlockChainActions/getBalance';
import {updateCurrencyData} from '../../../../api/Actions';

const WalletList = props => {
  //redux
  const dispatch = useDispatch();
  const setSelectedWalletDetails = item => dispatch(addWalletName(item));

  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const defaultCurrencyRedux = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );
  const walletDetailsFromRedux = useSelector(
    state => state.walletDetailReducer.currencyList,
  );
  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);
  const [walletDetails, setWalletDetails] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLoading, setLoading] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      if (!isEmpty(walletList)) {
        getWalletData();
      }
      return () => {
        setWalletDetails([]);
      };
    }, [selectedWalletIndex, walletList]),
  );

  const getWalletData = () => {
    if (selectedWalletIndex.length != 0) {
      setSelectedIndex(selectedWalletIndex);
    } else {
      setSelectedIndex(0);
    }
    setWalletDetails(walletList);
  };

  //for save selectedwalletIndex
  const saveSelectedWalletIndex = index => {
    dispatch(setWalletIndex(index));
  };

  const nav = async index => {
    saveSelectedWalletIndex(index);
    let filteredDisabledData = [];
    walletDetails[index]?.map((paramData, paramIndex) => {
      if (paramData.enabledStatus == true) {
        filteredDisabledData.push(paramData);
      }
    });
    try {
      setLoading(true);
      const {res} = await fetchBalance(filteredDisabledData);
      dispatch(selectedCurrencyList(res));
      setLoading(false);
      props.navigation.navigate('WalletHome');
    } catch (e) {
      props.navigation.navigate('WalletHome');
      console.log('e on WalletHome', e);
    }
  };

  async function fetchBalance(data) {
    const {currencyList = []} = await getFiatPriceandImage(data);
    for (let i = 0; i < currencyList.length; i++) {
      const {balance, accurateBal} = await getBalance(data[i]);
      currencyList[i].balance = parseFloat(balance);
      currencyList[i].accurateBal = accurateBal;
    }
    return {res: currencyList};
  }

  const getFiatPriceandImage = async data => {
    try {
      let partDta = [];
      data?.map((item, index) => {
        partDta.push({
          contractAddress: item?.contractAddress,
          currencySymbol: item?.currencySymbol,
          imgUrl: item?.imgUrl,
          fiatVal: item?.fiatVal,
          capId: item?.capId,
        });
      });
      let params = {
        fiatSymbol: defaultCurrencyRedux?.symbol,
        walletArr: partDta,
      };
      if (!isEmpty(params?.walletArr)) {
        const {currencyListRes = []} = await updateCurrencyData(params);

        for (var c = 0; c < data.length; c++) {
          data[c].imgUrl =
            currencyListRes[c]?.imgUrl == '' ? '' : currencyListRes[c]?.imgUrl;
          data[c].fiatVal = currencyListRes[c]?.fiatVal ?? data[c]?.fiatVal ?? 0;
        }
        // console.log(currencyListRes, 'currencyListRes');
        return {
          currencyList: data,
        };
      } else {
        return {
          currencyList: [],
        };
      }
    } catch (err) {
      console.log(err, 'err on getFiatPriceandImage');
      return {
        currencyList: Array.isArray(data) ? data : [],
      };
    }
  };

  return (
    <>
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: Colors.PRIMARY,
        }}
      />
      <AppHeader name={'My Wallets'} leftImage={'back'} rightImage={'add'} />
      <SafeAreaView style={style.container}>
        <AppLoader loading={isLoading} msg={'Switching Wallet'} />
        <FlatList
          showsVerticalScrollIndicator={false}
          data={walletDetails}
          renderItem={({item, index}) => (
            <View>
              {item[0].walletType != 'SingleCoin' ? (
                <TouchableOpacity
                  onPress={() => {
                    nav(index);
                  }}>
                  <View
                    style={{
                      marginHorizontal: 5,
                      justifyContent: 'space-between',
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: theme.PrimaryCardColor,
                      paddingHorizontal: 5,
                      paddingVertical: 5,
                      borderRadius: 10,
                      elevation: 1,
                      marginTop: 20,
                    }}>
                    <View
                      style={{
                        alignItems: 'center',
                        flexDirection: 'row',
                        marginHorizontal: 5,
                      }}>
                      {selectedIndex == index ? (
                        <Icon
                          type={AppIcons.MaterialIcons}
                          name={'radio-button-checked'}
                          size={25}
                          color={theme.text}
                          onPress={() => {
                            nav(index);
                          }}
                        />
                      ) : (
                        <Icon
                          type={AppIcons.MaterialIcons}
                          name={'radio-button-off'}
                          size={25}
                          color={Colors.GREY}
                          onPress={() => {
                            nav(index);
                          }}
                        />
                      )}
                      <Image
                        source={Images.currentLogo}
                        style={{
                          width: 35,
                          height: 35,
                          borderRadius: 20,
                          marginHorizontal: 5,
                        }}
                      />

                      <View
                        style={{flexDirection: 'column', marginHorizontal: 5}}>
                        <Text
                          style={{
                            fontFamily: Fonts.semiBold,
                            color: theme.text,
                            fontSize: 14,
                          }}>
                          {item[0].walletName.slice(0, 20) +
                            item[0].walletName.slice(21, 30)}
                        </Text>
                        <Text
                          style={{
                            color: Colors.GREY,
                            fontFamily: Fonts.semiBold,
                            fontSize: 12,
                          }}>
                          MultiCoin Wallet
                        </Text>
                      </View>
                    </View>

                    <View style={{left: -10}}>
                      <Icon
                        type={AppIcons.Entypo}
                        name={'dots-three-vertical'}
                        size={25}
                        color={theme.text}
                        style={{
                          alignSelf: 'center',
                        }}
                        onPress={() => {
                          setSelectedWalletDetails({
                            selectedIndexForEditName: index,
                            item: item[0],
                          });

                          props.navigation.navigate('ShowWalletDetails');
                        }}
                      />
                    </View>
                  </View>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={() => {
                    nav(index);
                  }}>
                  <View
                    style={{
                      marginHorizontal: 5,
                      justifyContent: 'space-between',
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: theme.cardBackground,
                      paddingHorizontal: 5,
                      paddingVertical: 5,
                      borderRadius: 10,
                      elevation: 1,
                      marginTop: 20,
                    }}>
                    <View
                      style={{
                        alignItems: 'center',
                        flexDirection: 'row',
                        marginHorizontal: 5,
                      }}>
                      {selectedIndex == index ? (
                        <Icon
                          type={AppIcons.MaterialIcons}
                          name={'radio-button-checked'}
                          size={25}
                          color={theme.text}
                          onPress={() => {
                            nav(index);
                          }}
                        />
                      ) : (
                        <Icon
                          type={AppIcons.MaterialIcons}
                          name={'radio-button-off'}
                          size={25}
                          color={Colors.GREY}
                          onPress={() => {
                            nav(index);
                          }}
                        />
                      )}
                      <View>
                        <Image
                          source={Images.singleCoin}
                          style={{width: 35, height: 35, marginHorizontal: 5}}
                        />
                      </View>
                      <View style={{marginHorizontal: 5}}>
                        <Text
                          style={{
                            fontFamily: Fonts.semiBold,
                            color: theme.text,
                            fontSize: 14,
                          }}>
                          {item[0].walletName.slice(0, 19) +
                            item[0].walletName.slice(20, 21)}
                        </Text>

                        <Text
                          style={{
                            color: Colors.GREY,
                            fontFamily: Fonts.semiBold,
                            fontSize: 12,
                          }}>
                          {item[0].walletaddress.slice(0, 10) +
                            '...' +
                            item[0].walletaddress.substr(
                              item[0].walletaddress.length - 15,
                            )}
                        </Text>
                      </View>
                    </View>

                    <View style={{left: -10}}>
                      <Icon
                        type={AppIcons.Entypo}
                        name={'dots-three-vertical'}
                        size={25}
                        color={theme.text}
                        style={{
                          alignSelf: 'center',
                        }}
                        onPress={() => {
                          setSelectedWalletDetails({
                            selectedIndexForEditName: index,
                            item: item[0],
                          });
                          props.navigation.navigate('ShowWalletDetails');
                        }}
                      />
                    </View>
                  </View>
                </TouchableOpacity>
              )}
            </View>
          )}
        />
      </SafeAreaView>
    </>
  );
};
export default WalletList;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    seperatorLine: {
      height: 1,
      backgroundColor: 'black',
    },
  });
