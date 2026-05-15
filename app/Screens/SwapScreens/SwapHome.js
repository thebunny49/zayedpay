import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  Image,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import {Fonts} from '../../assets/Fonts/Fonts';
import {Images} from '../../assets/Images/Images';
import themeContext from '../../Global/Theme/themeContext';
import {Colors} from '../../Global/Theme/Colors';
import {useDispatch, useSelector} from 'react-redux';
import SelectDropdown from 'react-native-select-dropdown';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import SwapEth from './SwapEth';
import Swap from './Swap';
import isEmpty from '../../Global/Helper/isEmpty';
import AppMainHeader from '../../Global/Components/AppMainHeader';
import {SwapTokenListApi, getAdminFeeApi} from '../../api/Actions';
import {TokenList} from '../../Redux/Actions/tokenListAction';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../localization/DirectionProvider';

const SwapHome = props => {
  const {t} = useTranslation();
  const {rowDirection, textAlign, isRtl} = useDirection();
  //theme config
  const theme = useContext(themeContext);
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [networkName, setNetworkName] = useState('');
  const [networkLists, setnetworkLists] = useState([]);
  const [walletDetails, setWalletDetails] = useState([]);
  const [isModalVisible3, setModalVisible3] = useState(false);
  const [adminFeeData, setAdminFeeDetails] = useState({
    feePer: '',
    adminAddress: '',
    chainId: '',
  });
  const [loader, setLoader] = useState(false);
  const [percentDecimailRetrict, setPercentDecimailRetrict] = useState(false);
  const walletList = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const TokensLists = useSelector(state => state.tokenListsReducer.tokenLists);

  useFocusEffect(
    React.useCallback(() => {
      if (!isEmpty(walletList)) {
        getWalletData();
      }
      return () => {
        // Once the Screen gets blur Remove Event Listener
        clearState();
      };
    }, [selectedWalletIndex, walletList]),
  );

  useEffect(() => {
    if (!networkName) {
      return;
    }
    getAdminFee();
  }, [networkName]);

  //getting selected wallet details
  const getWalletData = () => {
    //after select a wallet
    setWalletDetails(walletList[selectedWalletIndex]);
  };
  useEffect(() => {
    var ethIndex = walletDetails.findIndex(
      val => val && val.currencySymbol === 'ETH',
    );
    var bnbIndex = walletDetails.findIndex(
      val => val && val.currencySymbol === 'BNB',
    );

    var network = [];
    if (ethIndex !== -1) {
      network.push('ETH');
    }
    if (bnbIndex !== -1) {
      network.push('BNB');
    }

    setnetworkLists(prev => {
      if (
        prev.length === network.length &&
        prev.every((item, index) => item === network[index])
      ) {
        return prev;
      }
      return network;
    });

    if (!network.length) {
      setNetworkName('');
      return;
    }

    if (!networkName || !network.includes(networkName)) {
      setNetworkName(network[0]);
    }
  }, [walletDetails, networkName]);

  const clearState = () => {
    setNetworkName('');
    setnetworkLists([]);
  };

  const toggleModal3 = param => {
    if (!isEmpty(param) && param == 'Close') {
      setModalVisible3(false);
    } else {
      setModalVisible3(true);
    }
  };

  const getAdminFee = async data => {
    try {
      var chainId;
      if (networkName == 'BNB') {
        chainId = 56;
      } else if (networkName == 'ETH') {
        chainId = 1;
      }
      // console.log(chainId, 'chainId+++');
      const {data, status} = await getAdminFeeApi(chainId);
      if (status) {
        if (!isEmpty(data)) {
          setAdminFeeDetails({
            feePer: data?.fee,
            adminAddress: data?.address,
            chainId: chainId,
          });
        }
      }
    } catch (e) {
      console.log(e, 'err on getAdminFee');
    }
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.background,
      }}>
      {/* <StatusBar
        translucent
        barStyle={theme?.theme == 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={theme.background}
      />
      <View style={{marginTop: 10}} /> */}
      <AppMainHeader name={t('swapScreen.title')} leftImage={'backMain'} />
      <View
        style={{
          marginTop: 8,
          marginHorizontal: 12,
          borderRadius: 14,
          backgroundColor: '#F7F8FB',
          borderWidth: 1,
          borderColor: '#E6E9EF',
          paddingHorizontal: 12,
          paddingVertical: 10,
          alignItems: 'center',
          flexDirection: rowDirection,
          justifyContent: 'space-between',
        }}>
        <View>
          <Text
            style={{
              fontFamily: Fonts.Regular,
              color: '#667085',
              fontSize: 12,
              textAlign,
            }}>
            {t('swapScreen.network')}
          </Text>
          <Text
            style={{
              fontFamily: Fonts.semiBold,
              color: '#101828',
              fontSize: 18,
              marginTop: 2,
              textAlign,
            }}>
            {networkName == 'BNB' ? 'BNB Smart Chain' : 'Ethereum'}
          </Text>
        </View>
        <View
          style={{
            width: '50%',
            justifyContent: 'flex-end',
            alignItems: 'center',
            flexDirection: rowDirection,
          }}>
          <SelectDropdown
            data={networkLists}
            defaultButtonText={networkName}
            dropdownIconPosition={isRtl ? 'right' : 'left'}
            renderDropdownIcon={() => {
              return (
                <Image
                  style={{
                    width: 35,
                    height: 35,
                  }}
                  source={
                    networkName == 'ETH' ? Images.ethLogo : Images.bscLogo
                  }
                />
              );
            }}
            buttonStyle={{
              borderRadius: 12,
              marginHorizontal: 5,
              backgroundColor: '#ECEFF5',
              width: '75%',
              height: 44,
            }}
            buttonTextStyle={{
              color: '#101828',
              fontFamily: Fonts.Bold,
              textAlign,
              fontSize: 13,
            }}
            dropdownStyle={{
              backgroundColor: theme.background,
            }}
            renderCustomizedRowChild={(item, index) => {
              return (
                <View style={{flexDirection: rowDirection, alignItems: 'center'}}>
                  <Image
                    style={{
                      width: 35,
                      height: 35,
                      marginHorizontal: 10,
                    }}
                    source={item == 'ETH' ? Images.ethLogo : Images.bscLogo}
                  />
                  <Text
                    style={{
                      color: theme.text,
                      fontFamily: Fonts.Bold,
                      fontSize: 12,
                    }}>
                    {item}
                  </Text>
                </View>
              );
            }}
            rowStyle={{
              borderBottomWidth: 0,
              borderBottomColor: Colors.LIGHTGREY,
            }}
            onSelect={(selectedItem, index) => {
              setNetworkName(selectedItem);
              toggleModal3('Close');
              setPercentDecimailRetrict(false);
            }}
            buttonTextAfterSelection={(selectedItem, index) => {
              return selectedItem;
            }}
            rowTextForSelection={(item, index) => {
              return item;
            }}
          />

          <TouchableOpacity
            onPress={() => toggleModal3()}
            style={{justifyContent: 'flex-end'}}>
            <Image
              style={{
                width: 30,
                height: 30,
                borderRadius: 20,
              }}
              source={
                theme?.theme == 'dark'
                  ? Images?.DarkSwapsetting
                  : Images?.Swapsetting
              }
            />
          </TouchableOpacity>
        </View>
      </View>
      <View style={{marginTop: 10}} />
      {networkName == 'ETH' ? (
        <SwapEth
          isModalVisible3={isModalVisible3}
          setModalVisible3={setModalVisible3}
          adminFeeData={!isEmpty(adminFeeData) ? adminFeeData : ''}
          networkName={networkName}
          loader={loader}
          setLoader={setLoader}
          percentDecimailRetrict={percentDecimailRetrict}
          setPercentDecimailRetrict={setPercentDecimailRetrict}
        />
      ) : (
        networkName == 'BNB' && (
          <Swap
            isModalVisible3={isModalVisible3}
            setModalVisible3={setModalVisible3}
            adminFeeData={!isEmpty(adminFeeData) ? adminFeeData : ''}
            networkName={networkName}
            loader={loader}
            setLoader={setLoader}
            percentDecimailRetrict={percentDecimailRetrict}
            setPercentDecimailRetrict={setPercentDecimailRetrict}
          />
        )
      )}
    </SafeAreaView>
  );
};

export default SwapHome;
