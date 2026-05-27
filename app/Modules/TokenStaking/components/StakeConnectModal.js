import React, {useContext, useMemo, useState} from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import {useSelector} from 'react-redux';
import Toast from 'react-native-simple-toast';
import {Colors} from '../../../Global/Theme/Colors';
import themeContext from '../../../Global/Theme/themeContext';
import {STAKING_COLORS} from '../theme/stakingTheme';
import {Fonts} from '../../../assets/Fonts/Fonts';
import AppButton from '../../../Global/Components/AppButton';
import AppTouchable from '../../../Global/Components/AppTouchable';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {useDirection} from '../../../localization/DirectionProvider';
import {
  getEvmWalletEntry,
} from '../../../Global/Helper/activateWalletForConnect';
import {resolveEvmConnectAddress} from '../../../Global/Helper/resolveEvmConnectAddress';
import {useStakingConnection} from '../context/StakingConnectionContext';

const shortAddr = addr =>
  addr && addr.length > 12 ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : addr;

const StakeConnectModal = ({visible, onClose, onConnected}) => {
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {textAlign, rowDirection, isRtl} = useDirection();
  const {connectWallet} = useStakingConnection();

  const walletListRaw = useSelector(state => state.walletReducer.walletList);
  const walletList = useMemo(
    () => (Array.isArray(walletListRaw) ? walletListRaw : []),
    [walletListRaw],
  );
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );

  const [stagedIndex, setStagedIndex] = useState(selectedWalletIndex);
  const [pickedIndex, setPickedIndex] = useState(null);

  const close = () => {
    setPickedIndex(null);
    onClose?.();
  };

  const confirmConnect = () => {
    if (pickedIndex == null) {
      return;
    }
    const {ok, address} = connectWallet(walletList, pickedIndex);
    if (!ok) {
      Toast.show(t('tokenStaking.connect.selectFirst'));
      return;
    }
    Toast.show(t('tokenStaking.connect.success'));
    setPickedIndex(null);
    onConnected?.({address, walletIndex: pickedIndex});
    onClose?.();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <Pressable style={styles.backdrop} onPress={close}>
        <Pressable
          style={[styles.card, {backgroundColor: theme.PrimaryCardColor}]}
          onPress={e => e.stopPropagation()}>
          <Text style={[styles.title, {color: theme.text, textAlign}]}>
            {t('tokenStaking.connect.modalTitle')}
          </Text>
          <Text style={[styles.sub, {textAlign}]}>
            {t('tokenStaking.connect.modalSubtitle')}
          </Text>

          {pickedIndex == null ? (
            <>
              <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
                {walletList.map((wallet, index) => {
                  const w0 = wallet?.[0];
                  const evm = getEvmWalletEntry(wallet);
                  const addr = evm?.walletaddress || w0?.walletaddress;
                  const name =
                    w0?.walletName?.slice(0, 24) ||
                    `${t('walletHome.header.accountPrefix')} ${index + 1}`;
                  const canUse = Boolean(evm?.privKey && addr);
                  const isStaged = stagedIndex === index;

                  return (
                    <AppTouchable
                      key={`stake-pick-${index}`}
                      style={[
                        styles.row,
                        {flexDirection: rowDirection},
                        {
                          borderColor: isStaged ? Colors.PRIMARY : '#E5E7EB',
                          borderWidth: isStaged ? 1.5 : 1,
                        },
                      ]}
                      onPress={() => canUse && setStagedIndex(index)}>
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{index + 1}</Text>
                      </View>
                      <View style={styles.mid}>
                        <Text
                          style={[styles.name, {color: theme.text}]}
                          numberOfLines={1}>
                          {name}
                        </Text>
                        <Text style={styles.addr} numberOfLines={1}>
                          {addr ? shortAddr(addr) : '—'}
                          {!canUse ? ` · ${t('settings.blankScreenNoEvm')}` : ''}
                        </Text>
                      </View>
                    </AppTouchable>
                  );
                })}
              </ScrollView>
              <AppButton
                borderRadius={10}
                marginTop={12}
                color="white"
                fontColor="white"
                width="100%"
                height={46}
                fontSize={14}
                value={t('tokenStaking.connect.proceed')}
                onPress={() => {
                  const evm = getEvmWalletEntry(walletList?.[stagedIndex]);
                  if (!evm?.privKey) {
                    Toast.show(t('tokenStaking.connect.selectFirst'));
                    return;
                  }
                  setPickedIndex(stagedIndex);
                }}
              />
            </>
          ) : (
            <View>
              <Text style={[styles.confirmTitle, {color: theme.text, textAlign}]}>
                {t('tokenStaking.connect.confirmTitle')}
              </Text>
              <Text style={[styles.confirmAddr, {textAlign}]}>
                {resolveEvmConnectAddress(walletList, pickedIndex) || '—'}
              </Text>
              <View style={[styles.actions, {flexDirection: rowDirection}]}>
                <TouchableOpacity
                  style={styles.secondaryBtn}
                  onPress={() => setPickedIndex(null)}>
                  <Text style={{color: theme.text, fontFamily: Fonts.semiBold}}>
                    {t('settings.connectHub.back')}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.primaryBtn} onPress={confirmConnect}>
                  <Text style={styles.primaryBtnText}>
                    {t('settings.connectHub.confirmCta')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {borderRadius: 14, padding: 18, maxHeight: '78%'},
  title: {fontFamily: Fonts.Bold, fontSize: 18},
  sub: {
    marginTop: 6,
    fontFamily: Fonts.Medium,
    fontSize: 13,
    color: Colors.GREY,
  },
  scroll: {maxHeight: 260, marginTop: 12},
  row: {
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginBottom: 8,
  },
  badge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {fontFamily: Fonts.Bold, fontSize: 11, color: Colors.WHITE},
  mid: {flex: 1, marginHorizontal: 10},
  name: {fontFamily: Fonts.semiBold, fontSize: 14},
  addr: {marginTop: 2, fontFamily: Fonts.Medium, fontSize: 12, color: Colors.GREY},
  confirmTitle: {marginTop: 12, fontFamily: Fonts.semiBold, fontSize: 15},
  confirmAddr: {
    marginTop: 8,
    fontFamily: Fonts.Medium,
    fontSize: 13,
    color: Colors.GREY,
  },
  actions: {marginTop: 18},
  secondaryBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    marginEnd: 8,
  },
  primaryBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: Colors.PRIMARY,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.WHITE,
  },
});

export default StakeConnectModal;
