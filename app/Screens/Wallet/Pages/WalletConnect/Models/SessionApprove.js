import React, {useCallback, useContext, useMemo} from 'react';
import {
  Text,
  View,
  Image,
  FlatList,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {Colors} from '../../../../../Global/Theme/Colors';
import {Fonts} from '../../../../../assets/Fonts/Fonts';
import AppButton from '../../../../../Global/Components/AppButton';
import themeContext from '../../../../../Global/Theme/themeContext';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../../../localization/DirectionProvider';

const SessionApprove = props => {
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {rowDirection, textAlign} = useDirection();
  const style = styles(theme);
  const {handleAccept, handleReject, visible, messages, selectedWalletList} =
    props;

  const name = messages?.params?.proposer?.metadata?.name;
  const url = messages?.params?.proposer?.metadata?.url;
  const icon = messages?.params?.proposer?.metadata?.icons?.[0];

  const chains = useMemo(() => {
    const required =
      messages?.params?.requiredNamespaces?.eip155?.chains || [];
    const optional =
      messages?.params?.optionalNamespaces?.eip155?.chains || [];
    return [...new Set([...required, ...optional])];
  }, [messages]);

  const filteredWallet = selectedWalletList?.filter(item => {
    return (
      item?.currencySymbol === 'ETH' ||
      item?.currencySymbol === 'BNB' ||
      item?.currencySymbol === 'MATIC'
    );
  });

  const formatChainLabel = chain => {
    if (!chain) {
      return '';
    }
    const parts = chain.split(':');
    return parts.length > 1 ? `Chain ${parts[1]}` : chain.toUpperCase();
  };

  const _renderItem = ({item}) => (
    <View
      style={[
        style.walletRow,
        {
          flexDirection: rowDirection,
          backgroundColor: theme.PrimaryCardColor,
          borderColor: theme.theme === 'dark' ? '#2D3440' : '#E8ECF2',
        },
      ]}>
      <View style={style.walletBadge}>
        <Text style={style.walletBadgeText}>
          {(item?.currencySymbol || 'EVM').slice(0, 1)}
        </Text>
      </View>
      <View style={style.walletTextWrap}>
        <Text style={[style.walletName, {color: theme.text, textAlign}]}>
          {item?.walletName}
        </Text>
        <Text style={[style.walletAddress, {textAlign}]} numberOfLines={1}>
          {item?.walletaddress
            ? `${item.walletaddress.slice(0, 10)}...${item.walletaddress.slice(-6)}`
            : ''}
        </Text>
      </View>
    </View>
  );

  const keyExtractor = useCallback((item, index) => index.toString(), []);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={handleReject}>
      <View style={style.modalBackground}>
        <View
          style={[
            style.modalContent,
            {
              backgroundColor: theme.background,
              borderColor: theme.primary || Colors.PRIMARY,
            },
          ]}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            bounces={false}
            contentContainerStyle={style.scrollContent}>
            <View style={style.headerBlock}>
              {icon ? (
                <Image source={{uri: icon}} style={style.dappIcon} />
              ) : (
                <View style={[style.dappIcon, style.dappIconPlaceholder]} />
              )}
              <Text style={[style.dappName, {color: theme.text, textAlign}]}>
                {name}
              </Text>
              <Text style={[style.connectLine, {textAlign}]}>
                {t('walletConnect.approve.wouldLikeToConnect')}
              </Text>
              {url ? (
                <Text style={[style.dappUrl, {textAlign}]} numberOfLines={1}>
                  {url.replace(/^https?:\/\//, '')}
                </Text>
              ) : null}
            </View>

            <Text style={[style.sectionLabel, {color: theme.text, textAlign}]}>
              {t('walletConnect.approve.requestedPermissions')}
            </Text>
            <View style={[style.chipRow, {flexDirection: rowDirection}]}>
              {chains.map((chain, index) => (
                <View key={`${chain}-${index}`} style={style.chainChip}>
                  <Text style={style.chainChipText}>
                    {formatChainLabel(chain)}
                  </Text>
                </View>
              ))}
            </View>

            <Text
              style={[
                style.sectionLabel,
                {color: theme.text, textAlign, marginTop: 16},
              ]}>
              {t('walletConnect.approve.yourWallet')}
            </Text>
            <FlatList
              data={filteredWallet}
              scrollEnabled={false}
              renderItem={_renderItem}
              keyExtractor={keyExtractor}
            />

            <AppButton
              borderRadius={10}
              marginTop={20}
              alignSelf="center"
              elevation={5}
              fontSize={14}
              height={45}
              fontColor={Colors.WHITE}
              fontFamily={Fonts.Bold}
              width="100%"
              value={t('walletConnect.approve.accept')}
              onPress={handleAccept}
            />
            <TouchableOpacity
              onPress={handleReject}
              style={style.rejectBtn}
              activeOpacity={0.7}>
              <Text style={[style.rejectText, {textAlign}]}>
                {t('walletConnect.approve.reject')}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default SessionApprove;

const styles = theme =>
  StyleSheet.create({
    modalBackground: {
      flex: 1,
      backgroundColor: '#00000040',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 16,
    },
    modalContent: {
      width: '100%',
      maxHeight: '85%',
      borderRadius: 14,
      borderWidth: 0.8,
      padding: 18,
    },
    scrollContent: {
      paddingBottom: 4,
    },
    headerBlock: {
      alignItems: 'center',
    },
    dappIcon: {
      width: 64,
      height: 64,
      borderRadius: 32,
      borderWidth: 1,
      borderColor: '#E5E7EB',
    },
    dappIconPlaceholder: {
      backgroundColor: '#E8F5FA',
    },
    dappName: {
      marginTop: 12,
      fontFamily: Fonts.Bold,
      fontSize: 17,
    },
    connectLine: {
      marginTop: 6,
      fontFamily: Fonts.Medium,
      fontSize: 14,
      color: Colors.LIGHTGREY,
    },
    dappUrl: {
      marginTop: 4,
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: Colors.PRIMARY,
    },
    sectionLabel: {
      fontFamily: Fonts.semiBold,
      fontSize: 14,
      marginTop: 18,
    },
    chipRow: {
      flexWrap: 'wrap',
      marginTop: 8,
    },
    chainChip: {
      backgroundColor: '#E8F5FA',
      borderRadius: 10,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderWidth: 1,
      borderColor: '#BEDDDF',
      marginEnd: 8,
      marginBottom: 8,
    },
    chainChipText: {
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: '#124A9E',
    },
    walletRow: {
      marginTop: 8,
      borderRadius: 12,
      borderWidth: 1,
      paddingHorizontal: 12,
      paddingVertical: 10,
      alignItems: 'center',
    },
    walletBadge: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: Colors.PRIMARY,
      alignItems: 'center',
      justifyContent: 'center',
      marginEnd: 10,
    },
    walletBadgeText: {
      color: Colors.WHITE,
      fontFamily: Fonts.Bold,
      fontSize: 13,
    },
    walletTextWrap: {
      flex: 1,
      minWidth: 0,
    },
    walletName: {
      fontFamily: Fonts.semiBold,
      fontSize: 14,
    },
    walletAddress: {
      marginTop: 2,
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: Colors.GREY,
    },
    rejectBtn: {
      marginTop: 14,
      alignSelf: 'center',
      paddingVertical: 8,
    },
    rejectText: {
      fontFamily: Fonts.Medium,
      fontSize: 14,
      color: Colors.LIGHTGREY,
    },
  });
