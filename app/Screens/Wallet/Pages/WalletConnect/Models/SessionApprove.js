import React, {useCallback, useContext} from 'react';
import {Text, View, Image, FlatList} from 'react-native';
import Modal from 'react-native-modal';
import {Colors} from '../../../../../Global/Theme/Colors';
import {Fonts} from '../../../../../assets/Fonts/Fonts';
import AppButton from '../../../../../Global/Components/AppButton';
import themeContext from '../../../../../Global/Theme/themeContext';

const SessionApprove = props => {
  //theme config
  const theme = useContext(themeContext);
  const {handleAccept, handleReject, visible, messages, selectedWalletList} =
    props;

  const name = messages?.params?.proposer?.metadata?.name;
  const url = messages?.params?.proposer?.metadata?.url;
  const methods = messages?.params?.requiredNamespaces?.eip155?.methods;
  const events = messages?.params?.requiredNamespaces?.eip155?.events;
  const chains = messages?.params?.requiredNamespaces?.eip155?.chains;
  const icon = messages?.params?.proposer?.metadata?.icons[0];
  const filteredWallet = selectedWalletList?.filter((item, index) => {
    if (item?.currencySymbol == 'ETH' || item?.currencySymbol == 'BNB') {
      return item;
    }
  });

  const _renderItem = ({item, index}) => {
    return (
      <View key={index}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: 5,
          }}>
          {/* <Image
            source={
              item?.tokenType == 'ERC20' ? Images.ethLogo : Images.bscLogo
            }
            style={{width: 30, height: 30}}
          /> */}
          <View style={{marginHorizontal: 10}}>
            <Text
              style={{
                fontFamily: Fonts.semiBold,
                color: theme.text,
                fontSize: 12,
              }}>
              {item?.walletName}
            </Text>
            <Text
              style={{
                fontFamily: Fonts.semiBold,
                color: Colors.GREY,
                fontSize: 12,
              }}>
              {item?.walletaddress?.slice(0, 10) +
                '...' +
                item?.walletaddress?.slice(30, 42)}
            </Text>
          </View>
        </View>
      </View>
    );
  };
  const keyExtractor = useCallback((item, index) => index.toString(), []);

  return (
    <Modal
      isVisible={visible}
      animationInTiming={600}
      animationOutTiming={500}
      onRequestClose={() => {}}
      onBackdropPress={() => {
        handleReject();
      }}>
      <View
        style={{
          height: 'auto',
          backgroundColor: theme.background,
          borderRadius: 10,
          paddingHorizontal: 20,
          paddingVertical: 20,
          width: '90%',
          alignSelf: 'center',
        }}>
        <View
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <Image
            source={{
              uri: icon,
            }}
            style={{
              width: 60,
              height: 60,
              borderRadius: 30,
              alignSelf: 'center',
              borderColor: 'rgba(255, 255, 255, 0.1)',
            }}
          />

          <Text
            style={{
              fontFamily: Fonts.semiBold,
              fontSize: 12,
              color: theme.text,
            }}>
            {name}
          </Text>
          <Text
            style={{
              fontFamily: Fonts.semiBold,
              fontSize: 12,
              color: Colors.GREY,
            }}>
            would like to connect
          </Text>
          <Text
            style={{
              fontFamily: Fonts.semiBold,
              fontSize: 12,
              color: Colors.GREY,
            }}>
            {url?.slice(8)}
          </Text>
        </View>
        <View style={{marginTop: 20}}>
          <Text
            style={{
              fontFamily: Fonts.semiBold,
              color: theme.text,
              fontSize: 12,
            }}>
            Requested Permissions:
          </Text>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: 5,
            }}>
            {chains?.map((chain, index) => {
              return (
                <Text
                  style={{
                    fontFamily: Fonts.semiBold,
                    fontSize: 12,
                    color: Colors.GREY,
                  }}
                  key={index}>
                  {chain?.toUpperCase()}
                </Text>
              );
            })}
          </View>
        </View>

        <View style={{marginTop: 5}}>
          <FlatList
            data={filteredWallet}
            showsVerticalScrollIndicator={false}
            renderItem={_renderItem}
            keyExtractor={keyExtractor}
          />
        </View>

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginTop: 20,
          }}>
          <AppButton
            borderRadius={10}
            marginBottom={5}
            alignSelf={'center'}
            elevation={5}
            fontSize={14}
            fontColor={Colors.WHITE}
            backgroundColor={Colors.GREEN}
            fontWeight={'bold'}
            width={'40%'}
            height={40}
            value={'Accept'}
            onPress={() => {
              handleAccept();
            }}
          />
          <AppButton
            borderRadius={10}
            marginBottom={5}
            alignSelf={'center'}
            elevation={5}
            fontSize={14}
            height={40}
            fontColor={Colors.WHITE}
            backgroundColor={Colors.RED}
            fontWeight={'bold'}
            value={'Reject'}
            width={'40%'}
            onPress={() => {
              handleReject();
            }}
          />
        </View>
      </View>
    </Modal>
  );
};
export default SessionApprove;
