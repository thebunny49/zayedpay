import '@walletconnect/react-native-compat';
import React, {
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import {SafeAreaView, Text, View} from 'react-native';
import {useSelector} from 'react-redux';
import {
  approveSession,
  createWeb3Wallet,
  pairConnection,
  provider,
  rejectSession,
} from './Actions/HandleInitialization';
import SessionApprove from './Models/SessionApprove';
import ConnectedSessions from './ConnectedSessions';
import {EIP155_SIGNING_METHODS} from './Actions/WalletConfig';
import TransactionApprove from './Models/TransactionApprove';
import {useDispatch} from 'react-redux';
import {Colors} from '../../../../Global/Theme/Colors';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import themeContext from '../../../../Global/Theme/themeContext';
import isEmpty from '../../../../Global/Helper/isEmpty';
import AppHeader from '../../../../Global/Components/AppHeader';
import AppButton from '../../../../Global/Components/AppButton';
import {addScanDetails} from '../../../../Redux/Actions/scanDetailsAction';
import AppLoader from '../../../../Global/Components/AppLoader';

const WalletConnect = props => {
  //theme config
  const theme = useContext(themeContext);
  const dispatch = useDispatch();
  const refRBSheet = useRef();

  const scanDetailFromRedux = useSelector(
    state => state.scanDataReducer.scanData,
  );
  const walletDetails = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );
  const fromDapp = props?.route?.params?.fromDapp;
  const [selectedWalletList, setSelectedWalletList] = useState([]);
  const [loader, setLoader] = useState({
    initialize: false,
    approve: false,
  });
  const [modelStatus, setModelStatus] = useState({
    approveConnection: false,
    approveMessage: false,
  });
  // Pairing State
  const [pairedProposal, setPairedProposal] = useState();
  // For Other Methods
  const [otherProposals, setOtherProposals] = useState({
    requestEventData: undefined,
    requestSession: undefined,
  });

  //every requests from site can handle by this based on methods
  const onSessionProposal = useCallback(proposal => {
    setPairedProposal(proposal);
  }, []);

  const onSessionRequestProposal = useCallback(proposal => {
    const {topic, params} = proposal;
    const {request} = params;
    const requestSessionData =
      provider?.engine?.signClient?.session?.get(topic);

    switch (request.method) {
      case EIP155_SIGNING_METHODS.ETH_SIGN:
      case EIP155_SIGNING_METHODS.PERSONAL_SIGN:
        console.log('method 1');

        if (
          !isEmpty(proposal) &&
          !isEmpty(requestSessionData) &&
          !isEmpty(fromDapp)
        ) {
          props.navigation.navigate('DappRbSheet', {
            visible: true,
            setModelStatus: setModelStatus,
            messages: {
              requestEventData: proposal,
              requestSession: requestSessionData,
            },
            provider: provider,
          });
        }

        setOtherProposals({
          requestEventData: proposal,
          requestSession: requestSessionData,
        });
        setModelStatus(prevState => ({
          ...prevState,
          ['approveMessage']: true,
        }));
        return;

      case EIP155_SIGNING_METHODS.ETH_SIGN_TYPED_DATA:
      case EIP155_SIGNING_METHODS.ETH_SIGN_TYPED_DATA_V3:
      case EIP155_SIGNING_METHODS.ETH_SIGN_TYPED_DATA_V4:
        console.log('method 2');
        return;
      case EIP155_SIGNING_METHODS.ETH_SEND_TRANSACTION:
      case EIP155_SIGNING_METHODS.ETH_SIGN_TRANSACTION:
        console.log('method 3', request.method);

        if (
          !isEmpty(proposal) &&
          !isEmpty(requestSessionData) &&
          !isEmpty(fromDapp)
        ) {
          props.navigation.navigate('DappRbSheet', {
            visible: true,
            setModelStatus: setModelStatus,
            messages: {
              requestEventData: proposal,
              requestSession: requestSessionData,
            },
            provider: provider,
          });
        }

        setOtherProposals({
          requestEventData: proposal,
          requestSession: requestSessionData,
        });
        setModelStatus(prevState => ({
          ...prevState,
          ['approveMessage']: true,
        }));
        return;
    }
  }, []);

  useEffect(() => {
    if (isEmpty(fromDapp)) {
      initializeConnection();
    }
    if (!isEmpty(walletDetails)) {
      getWalletBalanceDetails();
    }

    return () => {
      dispatch(addScanDetails([]));
    };
  }, [walletDetails, selectedWalletIndex]);

  useEffect(() => {
    if (!isEmpty(scanDetailFromRedux)) {
      console.log('startPairing called');
      startPairing(scanDetailFromRedux);
    }
  }, [scanDetailFromRedux]);

  useEffect(() => {
    //for approve connection
    if (modelStatus?.approveConnection) {
      console.log('approve Called');
      createConnectionRequest();
    }

    //for signMessage
    provider?.on('session_request', onSessionRequestProposal);
  }, [
    modelStatus?.approveConnection,
    modelStatus?.approveMessage,
    onSessionProposal,
    onSessionRequestProposal,
  ]);

  const initializeConnection = async () => {
    setLoader(prevState => ({
      ...prevState,
      ['initialize']: true,
    }));
    try {
      let {status, result} = await createWeb3Wallet();
      if (status) {
        setLoader(prevState => ({
          ...prevState,
          ['initialize']: false,
        }));
      }
    } catch (e) {
      console.log(e, 'e in initializeConnection');
      setLoader(prevState => ({
        ...prevState,
        ['initialize']: false,
      }));
    }
  };

  const startPairing = async uri => {
    console.log(uri, 'uri');
    try {
      let {status} = await pairConnection(uri);
      if (status) {
        console.log('status in startPairing', status);

        //we delay connection due to wallet connect issue
        setTimeout(() => {
          setModelStatus(prevState => ({
            ...prevState,
            ['approveConnection']: true,
          }));
        }, 500);
      }
    } catch (e) {
      console.log('e on startPair', e);
    }
  };

  const createConnectionRequest = async () => {
    try {
      setLoader(prevState => ({
        ...prevState,
        ['approve']: true,
      }));
      provider?.on('session_proposal', onSessionProposal);
      setLoader(prevState => ({
        ...prevState,
        ['approve']: false,
      }));
    } catch (e) {
      console.log('e on createConnectionRequest', e);
    }
  };

  const AcceptConnection = async () => {
    setModelStatus(prevState => ({
      ...prevState,
      ['approveConnection']: false,
    }));
    try {
      setLoader(prevState => ({
        ...prevState,
        ['approve']: true,
      }));
      console.log('pairedProposal', pairedProposal);
      const {result, status} = await approveSession(pairedProposal);
      if (status) {
        setLoader(prevState => ({
          ...prevState,
          ['approve']: false,
        }));

        if (fromDapp) {
          props.navigation.goBack();
        }
      }
    } catch (e) {
      console.log('e on AcceptConnection', e);
      setLoader(prevState => ({
        ...prevState,
        ['approve']: false,
      }));
      setModelStatus(prevState => ({
        ...prevState,
        ['approveConnection']: false,
      }));
    }
  };

  const RejectConnection = async () => {
    try {
      setModelStatus(prevState => ({
        ...prevState,
        ['approveConnection']: false,
      }));
      setLoader(prevState => ({
        ...prevState,
        ['approve']: true,
      }));
      await rejectSession(pairedProposal);
      setLoader(prevState => ({
        ...prevState,
        ['approve']: false,
      }));
    } catch (e) {
      console.log('RejectConnection e', e);
      setLoader(prevState => ({
        ...prevState,
        ['approve']: true,
      }));
      setModelStatus(prevState => ({
        ...prevState,
        ['approveConnection']: false,
      }));
    }
  };

  const getWalletBalanceDetails = async () => {
    let filteredDisabledData = [];
    walletDetails[selectedWalletIndex]?.map((paramData, paramIndex) => {
      if (paramData.enabledStatus == true) {
        filteredDisabledData.push(paramData);
      }
    });

    setSelectedWalletList(filteredDisabledData);
  };

  return (
    <>
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: Colors.PRIMARY,
        }}
      />
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: theme.background,
        }}>
        <AppHeader name={'WalletConnect'} leftImage={'back'} />
        <AppLoader loading={loader?.approve} />

        {/* connect option */}
        <View style={{flex: 0.9, backgroundColor: theme.cardBackground}}>
          <View style={{marginHorizontal: 10, marginTop: 20}}>
            <Text
              style={{
                fontFamily: Fonts.semiBold,
                color: theme.text,
                fontSize: 16,
              }}>
              Connect your wallet with WalletConnect to make transactions
            </Text>

            <AppButton
              borderRadius={10}
              marginTop={20}
              alignSelf={'center'}
              elevation={5}
              fontSize={14}
              fontColor={Colors.BLACK}
              fontWeight={'bold'}
              height={45}
              disabled={loader?.initialize}
              loading={loader?.initialize}
              value={'Make New Connection'}
              width={'90%'}
              onPress={() => {
                props.navigation.navigate('AppScanner');
              }}
            />
          </View>
        </View>

        {/* connected sessions */}

        <View style={{flex: 3}}>
          <View style={{marginTop: 10}} />
          <Text
            style={{
              fontFamily: Fonts.semiBold,
              color: theme.text,
              fontSize: 14,
              marginHorizontal: 10,
            }}>
            Connected Sessions
          </Text>
          <View style={{marginTop: 20}} />
          <ConnectedSessions />
        </View>

        {/* models */}
        {!isEmpty(pairedProposal) && modelStatus?.approveConnection && (
          <SessionApprove
            visible={modelStatus?.approveConnection}
            messages={pairedProposal}
            handleAccept={AcceptConnection}
            handleReject={RejectConnection}
            selectedWalletList={selectedWalletList}
          />
        )}
        {!isEmpty(otherProposals?.requestEventData) &&
          modelStatus?.approveMessage && (
            <TransactionApprove
              visible={modelStatus?.approveMessage}
              setModelStatus={setModelStatus}
              messages={otherProposals}
              provider={provider}
            />
          )}
      </SafeAreaView>
    </>
  );
};
export default WalletConnect;
