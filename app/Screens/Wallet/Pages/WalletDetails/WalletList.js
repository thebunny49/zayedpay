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

  const shortWalletName = (name = '') =>
    name?.length > 20 ? `${name.slice(0, 20)}...` : name;
  const shortAddress = (addr = '') =>
    addr?.length > 20 ? `${addr.slice(0, 10)}...${addr.slice(-10)}` : addr;

  const renderWalletCard = ({item, index}) => {
    const walletMeta = item?.[0] || {};
    const isMultiCoin = walletMeta.walletType != 'SingleCoin';
    const isSelected = selectedIndex == index;
    return (
      <TouchableOpacity
        onPress={() => nav(index)}
        activeOpacity={0.9}
        style={[
          style.walletCard,
          {
            backgroundColor: theme.cardBackground,
            borderColor: isSelected ? Colors.PRIMARY : Colors.LIGHTGREY,
          },
        ]}>
        <View style={style.leftWrap}>
          <Icon
            type={AppIcons.MaterialIcons}
            name={isSelected ? 'radio-button-checked' : 'radio-button-off'}
            size={22}
            color={isSelected ? Colors.PRIMARY : Colors.GREY}
          />
          <Image
            source={isMultiCoin ? Images.currentLogo : Images.singleCoin}
            style={style.walletIcon}
          />
          <View style={style.walletTextWrap}>
            <Text style={[style.walletName, {color: theme.text}]}>
              {shortWalletName(walletMeta.walletName)}
            </Text>
            <Text style={style.walletSubText}>
              {isMultiCoin
                ? 'MultiCoin Wallet'
                : shortAddress(walletMeta.walletaddress)}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => {
            setSelectedWalletDetails({
              selectedIndexForEditName: index,
              item: walletMeta,
            });
            props.navigation.navigate('ShowWalletDetails');
          }}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Icon
            type={AppIcons.Entypo}
            name={'dots-three-vertical'}
            size={18}
            color={theme.text}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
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
          contentContainerStyle={style.listContent}
          renderItem={renderWalletCard}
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
    listContent: {
      paddingHorizontal: 12,
      paddingTop: 8,
      paddingBottom: 20,
    },
    walletCard: {
      marginTop: 12,
      borderRadius: 14,
      borderWidth: 1,
      paddingHorizontal: 12,
      paddingVertical: 10,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    leftWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    walletIcon: {
      width: 34,
      height: 34,
      borderRadius: 17,
      marginLeft: 8,
      marginRight: 10,
    },
    walletTextWrap: {
      flex: 1,
    },
    walletName: {
      fontFamily: Fonts.semiBold,
      fontSize: 14,
    },
    walletSubText: {
      marginTop: 2,
      color: Colors.GREY,
      fontFamily: Fonts.Medium,
      fontSize: 12,
    },
    seperatorLine: {
      height: 1,
      backgroundColor: 'black',
    },
  });
