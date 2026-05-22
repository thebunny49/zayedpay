import React, {useContext, useState} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import {useFocusEffect} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {addWalletName} from '../../../../Redux/Actions/walletNameEditAction';
import AppMainHeader from '../../../../Global/Components/AppMainHeader';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import AppLoader from '../../../../Global/Components/AppLoader';
import AppTouchable from '../../../../Global/Components/AppTouchable';
import {setWalletIndex} from '../../../../Redux/Actions/walletDetailsAction';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {selectedCurrencyList} from '../../../../Redux/Actions/selectedcurrencyListAction';
import {
  clearFiatPriceCache,
  fetchWalletBalances,
  getEnabledWalletTokens,
} from '../../../../Global/Helper/walletBalanceFetch';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../../localization/DirectionProvider';

const WalletList = props => {
  const dispatch = useDispatch();
  const setSelectedWalletDetails = item => dispatch(addWalletName(item));
  const {t} = useTranslation();
  const {rowDirection, textAlign} = useDirection();

  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const defaultCurrencyRedux = useSelector(
    state => state.defaultCurrencyReducer.defaultCurrency,
  );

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

  const saveSelectedWalletIndex = index => {
    dispatch(setWalletIndex(index));
  };

  const nav = async index => {
    saveSelectedWalletIndex(index);
    clearFiatPriceCache();
    const filteredDisabledData = getEnabledWalletTokens(walletDetails, index);
    try {
      setLoading(true);
      const res = await fetchWalletBalances(
        filteredDisabledData,
        defaultCurrencyRedux?.symbol,
        {forcePriceRefresh: true},
      );
      dispatch(selectedCurrencyList(res));
      setLoading(false);
      props.navigation.navigate('WalletHome');
    } catch (e) {
      props.navigation.navigate('WalletHome');
      console.log('e on WalletHome', e);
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
      <AppTouchable
        onPress={() => nav(index)}
        style={[
          style.walletCard,
          {
            flexDirection: rowDirection,
            backgroundColor: theme.PrimaryCardColor,
            borderColor: isSelected
              ? Colors.PRIMARY
              : theme.theme === 'dark'
              ? '#2D3440'
              : '#E8ECF2',
            overflow: 'hidden',
          },
        ]}>
        <View style={[style.leftWrap, {flexDirection: rowDirection}]}>
          <Icon
            type={AppIcons.MaterialIcons}
            name={isSelected ? 'radio-button-checked' : 'radio-button-off'}
            size={22}
            color={isSelected ? Colors.PRIMARY : Colors.GREY}
          />
          <View
            style={[
              style.walletIconWrap,
              {
                backgroundColor:
                  theme.theme === 'dark'
                    ? 'rgba(4, 89, 186, 0.22)'
                    : Colors.CARDCOLOR,
              },
            ]}>
            <Icon
              type={AppIcons.MaterialIcons}
              name="account-balance-wallet"
              size={20}
              color={Colors.PRIMARY}
            />
          </View>
          <View style={style.walletTextWrap}>
            <Text
              style={[style.walletName, {color: theme.text, textAlign}]}
              numberOfLines={1}>
              {shortWalletName(walletMeta.walletName)}
            </Text>
            <Text style={[style.walletSubText, {textAlign}]}>
              {isMultiCoin
                ? t('walletHome.header.multiCoin')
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
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
          activeOpacity={0.7}
          style={style.menuBtn}>
          <Icon
            type={AppIcons.Entypo}
            name={'dots-three-vertical'}
            size={18}
            color={theme.text}
          />
        </TouchableOpacity>
      </AppTouchable>
    );
  };

  const listEmpty = () => (
    <View style={style.emptyWrap}>
      <Text style={[style.emptyText, {color: theme.text, textAlign}]}>
        {t('walletHome.header.noWalletsFound')}
      </Text>
    </View>
  );

  return (
    <>
      <SafeAreaView style={style.topInset} />
      <SafeAreaView style={style.screen}>
        <AppMainHeader
          name={t('walletList.title')}
          leftImage={'backMain'}
          rightImage={'add'}
        />
        <AppLoader loading={isLoading} msg={t('walletList.switchingWallet')} />
        <View style={style.scrollPad}>
          <Text style={[style.hint, {color: Colors.GREY, textAlign}]}>
            {t('walletList.hint')}
          </Text>
          <FlatList
            showsVerticalScrollIndicator={false}
            data={walletDetails}
            keyExtractor={(_, index) => `wallet-${index}`}
            contentContainerStyle={
              walletDetails.length === 0
                ? style.listContentEmpty
                : style.listContent
            }
            ListEmptyComponent={listEmpty}
            renderItem={renderWalletCard}
          />
        </View>
      </SafeAreaView>
    </>
  );
};

export default WalletList;

const styles = theme =>
  StyleSheet.create({
    topInset: {
      flex: 0,
      backgroundColor: Colors.PRIMARY,
    },
    screen: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scrollPad: {
      flex: 1,
      paddingHorizontal: 14,
      paddingTop: 8,
    },
    hint: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      lineHeight: 18,
      marginBottom: 12,
      paddingHorizontal: 2,
    },
    listContent: {
      paddingBottom: 28,
    },
    listContentEmpty: {
      flexGrow: 1,
      paddingBottom: 28,
    },
    emptyWrap: {
      flex: 1,
      paddingTop: 40,
      alignItems: 'center',
    },
    emptyText: {
      fontFamily: Fonts.Medium,
      fontSize: 14,
    },
    walletCard: {
      marginBottom: 10,
      borderRadius: 14,
      borderWidth: 1,
      paddingHorizontal: 14,
      paddingVertical: 12,
      justifyContent: 'space-between',
      alignItems: 'center',
      elevation: 1,
      shadowColor: Colors.GREY,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.12,
      shadowRadius: 4,
    },
    leftWrap: {
      alignItems: 'center',
      flex: 1,
      marginEnd: 8,
    },
    walletIconWrap: {
      width: 40,
      height: 40,
      borderRadius: 12,
      marginStart: 10,
      marginEnd: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    walletTextWrap: {
      flex: 1,
      minWidth: 0,
    },
    walletName: {
      fontFamily: Fonts.semiBold,
      fontSize: 15,
    },
    walletSubText: {
      marginTop: 4,
      color: Colors.GREY,
      fontFamily: Fonts.Medium,
      fontSize: 12,
    },
    menuBtn: {
      padding: 4,
    },
  });
