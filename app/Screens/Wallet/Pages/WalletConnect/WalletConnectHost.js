import React, {useContext, useEffect, useRef, useState, useMemo} from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import {EventRegister} from 'react-native-event-listeners';
import Toast from 'react-native-simple-toast';
import {useDispatch, useSelector} from 'react-redux';
import {useTranslation} from 'react-i18next';
import themeContext from '../../../../Global/Theme/themeContext';
import {Colors} from '../../../../Global/Theme/Colors';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import {Images} from '../../../../assets/Images/Images';
import AppButton from '../../../../Global/Components/AppButton';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import {useDirection} from '../../../../localization/DirectionProvider';
import {resolveEvmConnectAddress} from '../../../../Global/Helper/resolveEvmConnectAddress';
import {activateWalletForConnect} from '../../../../Global/Helper/activateWalletForConnect';
import {
  WC_EVENTS,
  approveWalletConnect,
  rejectWalletConnect,
} from './walletConnectFlow';

const CHAIN_META = {
  'eip155:1': {name: 'Ethereum', logo: Images.ethLogo},
  'eip155:5': {name: 'Ethereum Goerli', logo: Images.ethLogo},
  'eip155:11155111': {name: 'Ethereum Sepolia', logo: Images.ethLogo},
  'eip155:56': {name: 'BNB Smart Chain', logo: Images.bscLogo},
  'eip155:97': {name: 'BNB Smart Chain Testnet', logo: Images.bscLogo},
  'eip155:137': {name: 'Polygon', logo: Images.ethLogo},
  'eip155:43114': {name: 'Avalanche C-Chain', logo: Images.ethLogo},
};

const getChainMeta = chain => {
  if (CHAIN_META[chain]) {
    return CHAIN_META[chain];
  }
  const id = chain?.split(':')?.[1];
  return {
    name: id ? `Chain ${id}` : 'EVM Network',
    logo: Images.ethLogo,
  };
};

const WalletConnectHost = () => {
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {rowDirection, textAlign, isRtl} = useDirection();
  const dispatch = useDispatch();
  const sheetRef = useRef(null);
  const style = styles(theme);

  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pickerIndex, setPickerIndex] = useState(0);

  const walletDetails = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );

  const evmAddress = useMemo(
    () => resolveEvmConnectAddress(walletDetails, pickerIndex),
    [walletDetails, pickerIndex],
  );

  const name = proposal?.params?.proposer?.metadata?.name || 'dApp';
  const url = proposal?.params?.proposer?.metadata?.url || '';
  const icon = proposal?.params?.proposer?.metadata?.icons?.[0];

  const chains = useMemo(() => {
    const required =
      proposal?.params?.requiredNamespaces?.eip155?.chains || [];
    const optional =
      proposal?.params?.optionalNamespaces?.eip155?.chains || [];
    return [...new Set([...required, ...optional])];
  }, [proposal]);

  const primaryChain = chains[0] || 'eip155:1';
  const chainMeta = getChainMeta(primaryChain);

  const displayUrl = url
    ? url.startsWith('http')
      ? url
      : `https://${url}`
    : '';

  const shortAddress = evmAddress
    ? `${evmAddress.slice(0, 7)}...${evmAddress.slice(-6)}`
    : '';

  const closeSheet = () => {
    sheetRef.current?.close();
    setProposal(null);
    setLoading(false);
  };

  const openSheet = nextProposal => {
    setPickerIndex(selectedWalletIndex);
    setProposal(nextProposal);
    setTimeout(() => sheetRef.current?.open(), 80);
  };

  useEffect(() => {
    const proposalSub = EventRegister.addEventListener(
      WC_EVENTS.SESSION_PROPOSAL,
      data => {
        openSheet(data);
      },
    );
    const connectedSub = EventRegister.addEventListener(
      WC_EVENTS.SESSION_CONNECTED,
      () => {
        closeSheet();
        Toast.show(t('walletConnect.connectedSuccess'));
      },
    );
    const failedSub = EventRegister.addEventListener(
      WC_EVENTS.SESSION_FAILED,
      data => {
        closeSheet();
        if (data?.message) {
          Toast.show(data.message);
        }
      },
    );
    const rejectedSub = EventRegister.addEventListener(
      WC_EVENTS.SESSION_REJECTED,
      () => {
        closeSheet();
      },
    );

    return () => {
      EventRegister.removeEventListener(proposalSub);
      EventRegister.removeEventListener(connectedSub);
      EventRegister.removeEventListener(failedSub);
      EventRegister.removeEventListener(rejectedSub);
    };
  }, [t]);

  const onApprove = async () => {
    if (!proposal) {
      return;
    }
    const {ok, address} = activateWalletForConnect(
      walletDetails,
      pickerIndex,
      dispatch,
    );
    if (!ok || !address) {
      Toast.show(t('walletConnect.noWalletAddress'));
      return;
    }
    setLoading(true);
    await approveWalletConnect(proposal, address);
    setLoading(false);
  };

  const onReject = async () => {
    const pending = proposal;
    setProposal(null);
    setLoading(true);
    await rejectWalletConnect(pending);
    setLoading(false);
    sheetRef.current?.close();
  };

  return (
    <RBSheet
      ref={sheetRef}
      closeOnDragDown
      closeOnPressMask
      onClose={() => {
        if (!loading && proposal) {
          rejectWalletConnect(proposal);
        }
        setProposal(null);
        setLoading(false);
      }}
      height={640}
      customStyles={{
        container: {
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          backgroundColor: theme.background,
        },
        wrapper: {backgroundColor: 'rgba(0,0,0,0.45)'},
        draggableIcon: {backgroundColor: '#D1D5DB', width: 40, height: 4},
      }}>
      <ScrollView
        style={style.sheetScroll}
        contentContainerStyle={style.sheetContent}
        showsVerticalScrollIndicator={false}
        bounces={false}>
        {/* Header */}
        <View style={[style.titleRow, {flexDirection: rowDirection}]}>
          <View style={style.titleSide} />
          <Text style={[style.sheetTitle, {color: theme.text}]}>
            {t('walletConnect.approve.connectTitle')}
          </Text>
          <TouchableOpacity
            style={style.titleSide}
            hitSlop={12}
            onPress={() =>
              Toast.show(
                displayUrl || t('walletConnect.approve.verifiedDomain'),
              )
            }>
            <Icon
              type={AppIcons.Feather}
              name="info"
              size={20}
              color={Colors.GREY}
            />
          </TouchableOpacity>
        </View>

        {/* DApp identity */}
        <View style={style.dappBlock}>
          {icon ? (
            <Image source={{uri: icon}} style={style.dappIcon} />
          ) : (
            <View style={[style.dappIcon, style.dappIconPlaceholder]}>
              <Icon
                type={AppIcons.Feather}
                name="globe"
                size={28}
                color={Colors.PRIMARY}
              />
            </View>
          )}
          <Text style={[style.connectHeadline, {color: theme.text, textAlign}]}>
            {t('walletConnect.approve.wantsToConnect', {name})}
          </Text>
          {displayUrl ? (
            <Text style={[style.dappUrl, {textAlign}]} numberOfLines={2}>
              {displayUrl}
            </Text>
          ) : null}
          {displayUrl ? (
            <View style={[style.verifiedRow, {flexDirection: rowDirection}]}>
              <Icon
                type={AppIcons.Feather}
                name="shield"
                size={14}
                color={Colors.PRIMARY}
              />
              <Text style={style.verifiedText}>
                {t('walletConnect.approve.verifiedDomain')}
              </Text>
            </View>
          ) : null}
        </View>

        <Text style={[style.sectionLabel, {textAlign}]}>
          {t('settings.blankScreenSelectAccount').toUpperCase()}
        </Text>
        {(walletDetails || []).map((wallet, index) => {
          const w0 = wallet?.[0];
          const addr = resolveEvmConnectAddress(walletDetails, index);
          const name =
            w0?.walletName?.slice(0, 20) ||
            `${t('walletHome.header.accountPrefix')} ${index + 1}`;
          const isPicked = index === pickerIndex;
          return (
            <TouchableOpacity
              key={`wc-pick-${index}`}
              onPress={() => setPickerIndex(index)}
              activeOpacity={0.85}
              style={[
                style.walletPickRow,
                {flexDirection: rowDirection},
                isPicked && style.walletPickRowActive,
                {
                  backgroundColor:
                    theme.theme === 'dark'
                      ? '#252B36'
                      : isPicked
                        ? '#E8F2FC'
                        : '#F9FAFB',
                  borderColor: isPicked ? Colors.PRIMARY : '#E8ECF2',
                },
              ]}>
              <Text style={style.walletPickBadge}>{`A${index + 1}`}</Text>
              <View style={style.walletPickText}>
                <Text
                  style={[style.walletPickName, {color: theme.text, textAlign}]}
                  numberOfLines={1}>
                  {name}
                </Text>
                {addr ? (
                  <Text
                    style={[
                      style.walletPickAddr,
                      {textAlign, writingDirection: 'ltr'},
                    ]}
                    numberOfLines={1}>
                    {`${addr.slice(0, 8)}...${addr.slice(-6)}`}
                  </Text>
                ) : null}
              </View>
              {isPicked ? (
                <Icon
                  type={AppIcons.Feather}
                  name="check"
                  size={18}
                  color={Colors.PRIMARY}
                />
              ) : null}
            </TouchableOpacity>
          );
        })}

        {/* Networks */}
        <Text style={[style.sectionLabel, {textAlign, marginTop: 14}]}>
          {t('walletConnect.approve.networks').toUpperCase()}
        </Text>
        <View
          style={[
            style.networkCard,
            {
              flexDirection: rowDirection,
              backgroundColor:
                theme.theme === 'dark' ? theme.PrimaryCardColor : '#F3F4F6',
            },
          ]}>
          <Image source={chainMeta.logo} style={style.chainLogo} />
          <View style={style.networkTextWrap}>
            <Text
              style={[style.networkName, {color: theme.text, textAlign}]}
              numberOfLines={1}>
              {chainMeta.name}
            </Text>
            {shortAddress ? (
              <Text
                style={[style.networkAddress, {textAlign, writingDirection: 'ltr'}]}
                numberOfLines={1}>
                {shortAddress}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={style.divider} />

        {/* Permissions */}
        <View style={[style.permissionRow, {flexDirection: rowDirection}]}>
          <View style={style.permissionIconWrap}>
            <Icon
              type={AppIcons.Feather}
              name="credit-card"
              size={18}
              color={Colors.PRIMARY}
            />
          </View>
          <Text style={[style.permissionText, {color: theme.text, textAlign}]}>
            {t('walletConnect.approve.permissionBalance')}
          </Text>
        </View>
        <View style={[style.permissionRow, {flexDirection: rowDirection}]}>
          <View style={style.permissionIconWrap}>
            <Icon
              type={AppIcons.Feather}
              name="check-circle"
              size={18}
              color={Colors.PRIMARY}
            />
          </View>
          <Text style={[style.permissionText, {color: theme.text, textAlign}]}>
            {t('walletConnect.approve.permissionTransactions')}
          </Text>
        </View>

        {/* Actions */}
        {loading ? (
          <ActivityIndicator
            size="large"
            color={Colors.PRIMARY}
            style={style.loader}
          />
        ) : (
          <View style={[style.actionsRow, {flexDirection: rowDirection}]}>
            <TouchableOpacity
              style={[
                style.cancelBtn,
                isRtl ? {marginStart: 10} : {marginEnd: 10},
              ]}
              onPress={onReject}
              activeOpacity={0.85}>
              <Text style={style.cancelBtnText}>
                {t('walletConnect.approve.reject')}
              </Text>
            </TouchableOpacity>
            <View style={style.connectBtnWrap}>
              <AppButton
                borderRadius={28}
                alignSelf="stretch"
                elevation={4}
                fontSize={15}
                height={52}
                fontColor={Colors.WHITE}
                fontFamily={Fonts.Bold}
                width="100%"
                value={t('walletConnect.approve.accept')}
                onPress={onApprove}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </RBSheet>
  );
};

export default WalletConnectHost;

const styles = theme =>
  StyleSheet.create({
    sheetScroll: {
      flex: 1,
    },
    sheetContent: {
      paddingHorizontal: 20,
      paddingTop: 4,
      paddingBottom: 24,
    },
    walletPickRow: {
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 12,
      borderWidth: 1,
      marginBottom: 8,
    },
    walletPickRowActive: {
      borderWidth: 1.5,
    },
    walletPickBadge: {
      fontFamily: Fonts.Bold,
      fontSize: 12,
      color: Colors.PRIMARY,
      minWidth: 28,
    },
    walletPickText: {
      flex: 1,
      marginStart: 8,
      marginEnd: 8,
      minWidth: 0,
    },
    walletPickName: {
      fontFamily: Fonts.semiBold,
      fontSize: 14,
    },
    walletPickAddr: {
      marginTop: 2,
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: Colors.GREY,
    },
    titleRow: {
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    titleSide: {
      width: 28,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sheetTitle: {
      flex: 1,
      fontFamily: Fonts.Bold,
      fontSize: 18,
      textAlign: 'center',
    },
    dappBlock: {
      alignItems: 'center',
      marginBottom: 20,
    },
    dappIcon: {
      width: 72,
      height: 72,
      borderRadius: 36,
      borderWidth: 1,
      borderColor: '#E5E7EB',
      marginBottom: 14,
    },
    dappIconPlaceholder: {
      backgroundColor: Colors.CARDCOLOR,
      alignItems: 'center',
      justifyContent: 'center',
    },
    connectHeadline: {
      fontFamily: Fonts.Bold,
      fontSize: 17,
      lineHeight: 24,
      paddingHorizontal: 8,
    },
    dappUrl: {
      marginTop: 8,
      fontFamily: Fonts.Medium,
      fontSize: 14,
      color: Colors.GREY,
      paddingHorizontal: 12,
    },
    verifiedRow: {
      marginTop: 10,
      alignItems: 'center',
    },
    verifiedText: {
      marginStart: 6,
      fontFamily: Fonts.Medium,
      fontSize: 13,
      color: Colors.PRIMARY,
    },
    sectionLabel: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: Colors.GREY,
      letterSpacing: 0.6,
      marginBottom: 10,
    },
    networkCard: {
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 14,
      alignItems: 'center',
      marginBottom: 16,
    },
    chainLogo: {
      width: 40,
      height: 40,
      borderRadius: 20,
      marginEnd: 12,
    },
    networkTextWrap: {
      flex: 1,
      minWidth: 0,
    },
    networkName: {
      fontFamily: Fonts.Bold,
      fontSize: 16,
    },
    networkAddress: {
      marginTop: 4,
      fontFamily: Fonts.Medium,
      fontSize: 14,
      color: Colors.GREY,
    },
    divider: {
      height: 1,
      backgroundColor: '#E5E7EB',
      marginBottom: 14,
    },
    permissionRow: {
      alignItems: 'center',
      marginBottom: 14,
    },
    permissionIconWrap: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: Colors.CARDCOLOR,
      alignItems: 'center',
      justifyContent: 'center',
      marginEnd: 12,
    },
    permissionText: {
      flex: 1,
      fontFamily: Fonts.Medium,
      fontSize: 15,
      lineHeight: 22,
    },
    actionsRow: {
      marginTop: 8,
      alignItems: 'stretch',
    },
    cancelBtn: {
      flex: 1,
      height: 52,
      borderRadius: 28,
      backgroundColor: Colors.CARDCOLOR,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 12,
    },
    cancelBtnText: {
      fontFamily: Fonts.Bold,
      fontSize: 15,
      color: Colors.PRIMARY,
    },
    connectBtnWrap: {
      flex: 1,
    },
    loader: {
      marginTop: 24,
      marginBottom: 12,
    },
  });
