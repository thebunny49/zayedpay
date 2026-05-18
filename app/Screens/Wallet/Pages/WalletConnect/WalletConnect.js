import '@walletconnect/react-native-compat';
import React, {
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import {SafeAreaView, Text, View, StyleSheet, ScrollView} from 'react-native';
import Toast from 'react-native-simple-toast';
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
import AppMainHeader from '../../../../Global/Components/AppMainHeader';
import AppButton from '../../../../Global/Components/AppButton';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../../localization/DirectionProvider';
import {addScanDetails} from '../../../../Redux/Actions/scanDetailsAction';
import AppLoader from '../../../../Global/Components/AppLoader';
import {isWalletConnectUri} from '../../../../Global/Helper/walletConnectUri';
import {resolveEvmConnectAddress} from '../../../../Global/Helper/resolveEvmConnectAddress';
import {activateWalletForConnect} from '../../../../Global/Helper/activateWalletForConnect';

const WalletConnect = props => {
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {textAlign} = useDirection();
  const screenStyle = screenStyles(theme);
  const dispatch = useDispatch();
  const refRBSheet = useRef();
  const openScanner = props?.route?.params?.openScanner;
  const pendingWcUri = props?.route?.params?.wcUri;
  const [walletReady, setWalletReady] = useState(false);
  const pairingStartedRef = useRef(false);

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
    if (!walletReady || pairingStartedRef.current) {
      return;
    }
    const uriFromScan =
      typeof scanDetailFromRedux === 'string' ? scanDetailFromRedux : '';
    if (isWalletConnectUri(uriFromScan)) {
      pairingStartedRef.current = true;
      startPairing(uriFromScan.trim());
      dispatch(addScanDetails(''));
    }
  }, [scanDetailFromRedux, walletReady]);

  useEffect(() => {
    if (!walletReady || pairingStartedRef.current) {
      return;
    }
    if (isWalletConnectUri(pendingWcUri)) {
      pairingStartedRef.current = true;
      startPairing(pendingWcUri.trim());
      props.navigation.setParams({wcUri: undefined});
    }
  }, [pendingWcUri, walletReady]);

  useEffect(() => {
    if (!walletReady || !openScanner) {
      return;
    }
    props.navigation.setParams({openScanner: undefined});
    props.navigation.navigate('AppScanner', {mode: 'walletConnect'});
  }, [walletReady, openScanner]);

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
      let {status} = await createWeb3Wallet();
      if (status) {
        setWalletReady(true);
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
      } else {
        pairingStartedRef.current = false;
      }
    } catch (e) {
      console.log('e on startPair', e);
      pairingStartedRef.current = false;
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
      const {ok, address} = activateWalletForConnect(
        walletDetails,
        selectedWalletIndex,
        dispatch,
      );
      if (!ok || !address) {
        Toast.show(t('walletConnect.noWalletAddress'));
        setLoader(prevState => ({
          ...prevState,
          ['approve']: false,
        }));
        return;
      }
      const {status} = await approveSession(pairedProposal, address);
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

    const evmAddress = resolveEvmConnectAddress(
      walletDetails,
      selectedWalletIndex,
    );
    if (evmAddress) {
      global.walletAddressForConnectWallet = evmAddress;
    }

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
        <AppMainHeader
          name={t('walletConnect.title')}
          leftImage={'backMain'}
        />
        <AppLoader loading={loader?.approve} />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={screenStyle.scrollContent}>
          <View
            style={[
              screenStyle.connectCard,
              {backgroundColor: theme.PrimaryCardColor},
            ]}>
            <Text style={[screenStyle.connectTitle, {color: theme.text, textAlign}]}>
              {t('walletConnect.title')}
            </Text>
            <Text style={[screenStyle.connectDesc, {textAlign}]}>
              {t('walletConnect.description')}
            </Text>
            <AppButton
              borderRadius={10}
              marginTop={16}
              alignSelf="center"
              elevation={5}
              fontSize={14}
              fontColor={Colors.WHITE}
              fontFamily={Fonts.Bold}
              height={48}
              disabled={loader?.initialize}
              loading={loader?.initialize}
              value={t('walletConnect.newConnection')}
              width="100%"
              onPress={() => {
                props.navigation.navigate('AppScanner', {
                  mode: 'walletConnect',
                });
              }}
            />
          </View>

          <Text style={[screenStyle.sectionTitle, {color: theme.text, textAlign}]}>
            {t('walletConnect.connectedSessions')}
          </Text>
          <ConnectedSessions />
        </ScrollView>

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

const screenStyles = theme =>
  StyleSheet.create({
    scrollContent: {
      paddingHorizontal: 14,
      paddingTop: 8,
      paddingBottom: 28,
    },
    connectCard: {
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.theme === 'dark' ? '#2D3440' : '#E8ECF2',
      paddingHorizontal: 16,
      paddingVertical: 16,
      marginBottom: 20,
      elevation: 1,
      shadowColor: Colors.GREY,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.12,
      shadowRadius: 4,
    },
    connectTitle: {
      fontFamily: Fonts.Bold,
      fontSize: 16,
    },
    connectDesc: {
      marginTop: 8,
      fontFamily: Fonts.Medium,
      fontSize: 13,
      lineHeight: 20,
      color: Colors.GREY,
    },
    sectionTitle: {
      fontFamily: Fonts.semiBold,
      fontSize: 15,
      marginBottom: 10,
      paddingHorizontal: 2,
    },
  });
