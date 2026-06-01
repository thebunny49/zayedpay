import React, {useContext, useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  Image,
  TouchableOpacity,
} from 'react-native';
import {Fonts} from '../../assets/Fonts/Fonts';
import {Images} from '../../assets/Images/Images';
import themeContext from '../../Global/Theme/themeContext';
import {Colors} from '../../Global/Theme/Colors';
import {useSelector} from 'react-redux';
import SelectDropdown from 'react-native-select-dropdown';
import {useFocusEffect} from '@react-navigation/native';
import SwapEth from './SwapEth';
import Swap from './Swap';
import isEmpty from '../../Global/Helper/isEmpty';
import AppMainHeader from '../../Global/Components/AppMainHeader';
import {getAdminFeeApi} from '../../api/Actions';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../localization/DirectionProvider';
import {
  setActiveBnbSwapNetwork,
  isBnbSwapNetworkKey,
  BNB_SWAP_NETWORK_KEYS,
} from '../../config/Swap/bnbSwapConfig';
import {
  getAvailableSwapNetworks,
  getSwapNetworkChainId,
} from '../../config/Swap/swapWalletNetworks';

const SwapHome = props => {
  const {t} = useTranslation();
  const {rowDirection, textAlign, isRtl} = useDirection();
  const theme = useContext(themeContext);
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

  const getNetworkLabel = useCallback(
    key => {
      if (key === 'ETH') {
        return t('swapScreen.networkEth');
      }
      if (key === BNB_SWAP_NETWORK_KEYS.TESTNET) {
        return t('swapScreen.networkBnbTestnet');
      }
      if (key === BNB_SWAP_NETWORK_KEYS.MAINNET) {
        return t('swapScreen.networkBnbMainnet');
      }
      return key;
    },
    [t],
  );

  useFocusEffect(
    React.useCallback(() => {
      if (!isEmpty(walletList)) {
        getWalletData();
      }
      return () => {
        clearState();
      };
    }, [selectedWalletIndex, walletList]),
  );

  useEffect(() => {
    if (!networkName) {
      return;
    }
    if (isBnbSwapNetworkKey(networkName)) {
      setActiveBnbSwapNetwork(networkName);
    }
    getAdminFee();
  }, [networkName]);

  const getWalletData = () => {
    setWalletDetails(walletList[selectedWalletIndex]);
  };

  useEffect(() => {
    if (!walletDetails?.length) {
      setnetworkLists([]);
      setNetworkName('');
      return;
    }

    let cancelled = false;
    (async () => {
      const {networks} = await getAvailableSwapNetworks(walletDetails);
      if (cancelled) {
        return;
      }

      setnetworkLists(prev => {
        if (
          prev.length === networks.length &&
          prev.every((item, index) => item === networks[index])
        ) {
          return prev;
        }
        return networks;
      });

      if (!networks.length) {
        setNetworkName('');
        return;
      }

      setNetworkName(prev => {
        if (prev && networks.includes(prev)) {
          return prev;
        }
        const next = networks[0];
        if (isBnbSwapNetworkKey(next)) {
          setActiveBnbSwapNetwork(next);
        }
        return next;
      });
    })();

    return () => {
      cancelled = true;
    };
  }, [walletDetails]);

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

  const getAdminFee = async () => {
    try {
      const chainId = getSwapNetworkChainId(networkName);
      if (!chainId) {
        return;
      }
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

  const networkSubtitle = getNetworkLabel(networkName);

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.background,
      }}>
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
            {networkSubtitle}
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
            defaultButtonText={getNetworkLabel(networkName) || networkName}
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
                    {getNetworkLabel(item)}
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
              if (isBnbSwapNetworkKey(selectedItem)) {
                setActiveBnbSwapNetwork(selectedItem);
              }
              toggleModal3('Close');
              setPercentDecimailRetrict(false);
            }}
            buttonTextAfterSelection={(selectedItem, index) => {
              return getNetworkLabel(selectedItem);
            }}
            rowTextForSelection={(item, index) => {
              return getNetworkLabel(item);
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
        isBnbSwapNetworkKey(networkName) && (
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
