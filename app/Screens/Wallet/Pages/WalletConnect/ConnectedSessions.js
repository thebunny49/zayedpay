import '@walletconnect/react-native-compat';
import React, {useContext, useState, useCallback} from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  Image,
  StyleSheet,
  FlatList,
  Modal,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {disconnectWallet, provider} from './Actions/HandleInitialization';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import {Colors} from '../../../../Global/Theme/Colors';
import themeContext from '../../../../Global/Theme/themeContext';
import isEmpty from '../../../../Global/Helper/isEmpty';
import AppLoader from '../../../../Global/Components/AppLoader';
import AppButton from '../../../../Global/Components/AppButton';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../../localization/DirectionProvider';

const ConnectedSessions = () => {
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {rowDirection, textAlign, isRtl} = useDirection();
  const chevronName = isRtl ? 'chevron-left' : 'chevron-right';
  const style = styles(theme);

  const [loader, setLoader] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [pendingDisconnect, setPendingDisconnect] = useState(null);

  const refreshSessions = useCallback(() => {
    if (!isEmpty(provider)) {
      setSessions(Object.values(provider.getActiveSessions()));
    } else {
      setSessions([]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshSessions();
    }, [refreshSessions]),
  );

  async function disconnectSession(topic) {
    try {
      setLoader(true);
      await disconnectWallet(topic);
      refreshSessions();
    } catch (e) {
      console.log('error on disconnect', e);
    } finally {
      setLoader(false);
      setPendingDisconnect(null);
    }
  }

  const renderSession = ({item}) => {
    const {name, icons, url} = item?.peer?.metadata || {};
    const iconUri = icons?.[0];

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => setPendingDisconnect(item)}
        style={[
          style.sessionCard,
          {
            flexDirection: rowDirection,
            backgroundColor: theme.PrimaryCardColor,
            borderColor:
              theme.theme === 'dark' ? '#2D3440' : '#E8ECF2',
          },
        ]}>
        <View style={[style.leftWrap, {flexDirection: rowDirection}]}>
          {iconUri ? (
            <Image
              source={{uri: iconUri}}
              style={style.dappIcon}
              resizeMode="cover"
            />
          ) : (
            <View style={[style.dappIcon, style.dappIconPlaceholder]}>
              <Icon
                type={AppIcons.Feather}
                name="globe"
                size={18}
                color={Colors.PRIMARY}
              />
            </View>
          )}
          <View style={style.textWrap}>
            <Text
              style={[style.sessionName, {color: theme.text, textAlign}]}
              numberOfLines={1}>
              {name || 'dApp'}
            </Text>
            <Text style={[style.sessionUrl, {textAlign}]} numberOfLines={1}>
              {url ? url.replace(/^https?:\/\//, '') : ''}
            </Text>
            <Text style={[style.sessionHint, {textAlign}]}>
              {t('walletConnect.tapToDisconnect')}
            </Text>
          </View>
        </View>
        <Icon
          type={AppIcons.Feather}
          name={chevronName}
          size={20}
          color={Colors.GREY}
        />
      </TouchableOpacity>
    );
  };

  const keyExtractor = useCallback((item, index) => item?.topic || String(index), []);

  return (
    <>
      <AppLoader loading={loader} />
      {sessions.length === 0 ? (
        <View style={style.emptyWrap}>
          <Icon
            type={AppIcons.Feather}
            name="link-2"
            size={32}
            color={Colors.GREY}
          />
          <Text style={[style.emptyText, {color: Colors.GREY, textAlign}]}>
            {t('walletConnect.noSessions')}
          </Text>
        </View>
      ) : (
        <FlatList
          data={sessions}
          showsVerticalScrollIndicator={false}
          renderItem={renderSession}
          keyExtractor={keyExtractor}
          contentContainerStyle={style.listContent}
        />
      )}

      <Modal
        transparent
        visible={!isEmpty(pendingDisconnect)}
        animationType="fade"
        onRequestClose={() => setPendingDisconnect(null)}>
        <View style={style.modalBackground}>
          <View
            style={[
              style.modalContent,
              {
                backgroundColor: theme.background,
                borderColor: theme.primary || Colors.PRIMARY,
              },
            ]}>
            <Text style={[style.modalTitle, {color: theme.text, textAlign}]}>
              {t('walletConnect.disconnectTitle')}
            </Text>
            <Text style={[style.modalDesc, {textAlign}]}>
              {t('walletConnect.disconnectMessage')}
            </Text>
            <AppButton
              borderRadius={10}
              marginTop={16}
              alignSelf="center"
              elevation={5}
              fontSize={14}
              height={45}
              fontColor={Colors.WHITE}
              fontFamily={Fonts.Bold}
              width="100%"
              value={t('walletConnect.disconnectConfirm')}
              onPress={() => {
                if (pendingDisconnect?.topic) {
                  disconnectSession(pendingDisconnect.topic);
                }
              }}
            />
            <TouchableOpacity
              onPress={() => setPendingDisconnect(null)}
              style={style.modalCancelBtn}>
              <Text style={[style.modalCancelText, {textAlign}]}>
                {t('walletConnect.disconnectCancel')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default ConnectedSessions;

const styles = theme =>
  StyleSheet.create({
    listContent: {
      paddingBottom: 24,
    },
    sessionCard: {
      marginBottom: 10,
      borderRadius: 14,
      borderWidth: 1,
      paddingHorizontal: 14,
      paddingVertical: 12,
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
    dappIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      marginEnd: 12,
    },
    dappIconPlaceholder: {
      backgroundColor: '#E8F5FA',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: '#BEDDDF',
    },
    textWrap: {
      flex: 1,
      minWidth: 0,
    },
    sessionName: {
      fontFamily: Fonts.semiBold,
      fontSize: 15,
    },
    sessionUrl: {
      marginTop: 4,
      fontFamily: Fonts.Medium,
      fontSize: 12,
      color: Colors.GREY,
    },
    sessionHint: {
      marginTop: 4,
      fontFamily: Fonts.Medium,
      fontSize: 11,
      color: Colors.PRIMARY,
    },
    emptyWrap: {
      paddingTop: 32,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyText: {
      marginTop: 12,
      fontFamily: Fonts.Medium,
      fontSize: 14,
    },
    modalBackground: {
      flex: 1,
      backgroundColor: '#00000040',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 16,
    },
    modalContent: {
      width: '100%',
      borderRadius: 14,
      padding: 18,
      borderWidth: 0.8,
    },
    modalTitle: {
      fontFamily: Fonts.semiBold,
      fontSize: 16,
      textAlign: 'center',
    },
    modalDesc: {
      marginTop: 10,
      fontFamily: Fonts.Medium,
      fontSize: 14,
      color: Colors.LIGHTGREY,
      textAlign: 'center',
    },
    modalCancelBtn: {
      marginTop: 14,
      alignSelf: 'center',
      paddingVertical: 8,
    },
    modalCancelText: {
      fontFamily: Fonts.Medium,
      fontSize: 14,
      color: Colors.LIGHTGREY,
    },
  });
