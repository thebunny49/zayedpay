import React, {useContext, useState} from 'react';
import {Text, View, Image} from 'react-native';
import Modal from 'react-native-modal';
import {
  handleSignMsg,
  handleTransaction,
  rejectTransaction,
} from '../Actions/Web3Transfers';
import {getSignParamsMessage} from '../Actions/walletConnectHelper';
import {EIP155_SIGNING_METHODS} from '../Actions/WalletConfig';
import {Colors} from '../../../../../Global/Theme/Colors';
import AppButton from '../../../../../Global/Components/AppButton';
import themeContext from '../../../../../Global/Theme/themeContext';
import isEmpty from '../../../../../Global/Helper/isEmpty';
import {Fonts} from '../../../../../assets/Fonts/Fonts';

const TransactionApprove = props => {
  //theme config
  const theme = useContext(themeContext);
  const [loader, setLoader] = useState(false);
  const {visible, setModelStatus, messages, provider} = props;

  const name = messages?.requestSession?.peer?.metadata?.name;
  const url = messages?.requestSession?.peer?.metadata?.url;
  const chains = messages?.requestEventData?.params?.chainId;
  const icon = messages?.requestSession?.peer?.metadata?.icons[0];

  const {id, topic, params} = messages?.requestEventData;
  const {request} = params;
  const {rpcURL} = messages?.requestSession?.requiredNamespaces?.eip155?.rpcMap;

  async function onApprove() {
    if (messages?.requestEventData) {
      switch (request.method) {
        case EIP155_SIGNING_METHODS.PERSONAL_SIGN:
        case EIP155_SIGNING_METHODS.ETH_SIGN:
          signMessages();
          return;
        case EIP155_SIGNING_METHODS.ETH_SEND_TRANSACTION:
        case EIP155_SIGNING_METHODS.ETH_SIGN_TRANSACTION:
          approveAndTransfer();
          return;
      }
    }
  }

  const signMessages = async () => {
    if (!isEmpty(request?.params)) {
      const message = getSignParamsMessage(request.params);
      const signMsgRes = await handleSignMsg(id, message, rpcURL);
      if (!isEmpty(signMsgRes)) {
        await provider?.respondSessionRequest({
          topic: topic,
          response: signMsgRes,
        });
      }
    }
    setModelStatus(prevState => ({
      ...prevState,
      ['approveMessage']: false,
    }));
  };

  const approveAndTransfer = async () => {
    if (!isEmpty(params?.request?.params)) {
      setLoader(true);
      const transferRes = await handleTransaction(
        id,
        params?.request?.params,
        rpcURL,
      );
      if (!isEmpty(transferRes)) {
        await provider?.respondSessionRequest({
          topic: topic,
          response: transferRes,
        });
      }
    }
    setLoader(false);
    setModelStatus(prevState => ({
      ...prevState,
      ['approveMessage']: false,
    }));
  };

  async function onReject() {
    if (messages?.requestEventData) {
      const response = await rejectTransaction(id);
      await provider?.respondSessionRequest({
        topic: topic,
        response: response,
      });
      setModelStatus(prevState => ({
        ...prevState,
        ['approveMessage']: false,
      }));
    }
  }

  return (
    <Modal
      isVisible={visible}
      animationInTiming={600}
      animationOutTiming={500}
      onRequestClose={() => {}}
      onBackdropPress={() => {
        onReject();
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
            <Text
              style={{
                fontFamily: Fonts.semiBold,
                fontSize: 12,
                color: Colors.GREY,
              }}>
              {chains}
            </Text>
          </View>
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
            loading={loader}
            height={40}
            value={'Accept'}
            onPress={() => {
              onApprove();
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
              onReject();
            }}
          />
        </View>
      </View>
    </Modal>
  );
};
export default TransactionApprove;
