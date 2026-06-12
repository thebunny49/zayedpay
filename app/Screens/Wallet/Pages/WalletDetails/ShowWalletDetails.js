import React, {useContext, useMemo, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import ToggleSwitch from 'toggle-switch-react-native';
import Toast from 'react-native-simple-toast';
import {Colors} from '../../../../Global/Theme/Colors';
import themeContext from '../../../../Global/Theme/themeContext';
import Modal from 'react-native-modal';
import {useSelector, useDispatch} from 'react-redux';
import {
  addWallet,
  setWalletIndex,
} from '../../../../Redux/Actions/walletDetailsAction';
import AppButton from '../../../../Global/Components/AppButton';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppInput from '../../../../Global/Components/AppInput';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import AppMainHeader from '../../../../Global/Components/AppMainHeader';
import AppTouchable from '../../../../Global/Components/AppTouchable';
import isEmpty from '../../../../Global/Helper/isEmpty';
import {updateObjectProperty} from '../../../../Global/Helper/HelperJSFunc';
import {
  countVisibleWallets,
  findFirstVisibleWalletIndex,
  isWalletLocked,
} from '../../../../Global/Helper/walletVisibilityHelpers';
import {useDirection} from '../../../../localization/DirectionProvider';
import {useTranslation} from 'react-i18next';

const ROW_LTR = {flexDirection: 'row'};

const ShowWalletDetails = props => {
  const theme = useContext(themeContext);
  const dispatch = useDispatch();
  const {t} = useTranslation();
  const {rowDirection, textAlign, isRtl} = useDirection();
  const endAlign = isRtl ? 'flex-start' : 'flex-end';

  const selectedWalletNameDetails = useSelector(
    state => state.walletNameEditReducer.walletName,
  );
  const walletList = useSelector(state => state.walletReducer.walletList);
  const passcodeStatus = useSelector(state => state.passcodeReducer.passcode);
  const activeWalletIndex = useSelector(state => state.walletIndexReducer.index);

  const walletItem = selectedWalletNameDetails?.item || {};
  const selectedWalletIndex =
    selectedWalletNameDetails?.selectedIndexForEditName ?? 0;
  const currentWalletEntry = walletList?.[selectedWalletIndex];
  const isMultiCoin = walletItem?.walletType === 'multicoin';
  const hasMnemonic =
    !isEmpty(walletItem?.mnemonic) && walletItem?.mnemonic !== '';
  const showExportKey =
    walletItem?.walletType && walletItem?.walletType !== 'multicoin';
  const walletLocked = isWalletLocked(currentWalletEntry);

  const [name, setName] = useState(walletItem?.walletName || '');
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [hideModalVisible, setHideModalVisible] = useState(false);

  const cardBg = theme.PrimaryCardColor || theme.cardBackground;
  const borderColor =
    theme.theme === 'dark' ? '#2D3440' : '#E8ECF2';
  const iconBg =
    theme.theme === 'dark' ? 'rgba(4, 89, 186, 0.22)' : Colors.CARDCOLOR;

  const createdByLabel = useMemo(
    () =>
      hasMnemonic
        ? t('walletDetailsScreen.createdByMnemonic')
        : t('walletDetailsScreen.createdByPrivateKey'),
    [hasMnemonic, t],
  );

  const editWalletName = () => {
    const newArray = updateObjectProperty(
      walletList,
      selectedWalletIndex,
      0,
      'walletName',
      name,
    );
    dispatch(addWallet(newArray));
    setEditModalVisible(false);
  };

  const hideWallet = () => {
    if (countVisibleWallets(walletList) <= 1) {
      Toast.show(t('walletDetailsScreen.hideWalletLastVisible'));
      setHideModalVisible(false);
      return;
    }

    const newArray = updateObjectProperty(
      walletList,
      selectedWalletIndex,
      0,
      'isHidden',
      true,
    );
    dispatch(addWallet(newArray));

    if (selectedWalletIndex === activeWalletIndex) {
      const nextIndex = findFirstVisibleWalletIndex(
        newArray,
        selectedWalletIndex,
      );
      dispatch(setWalletIndex(nextIndex));
    }

    setHideModalVisible(false);
    props.navigation.goBack();
  };

  const toggleWalletLock = () => {
    const nextLocked = !walletLocked;
    const newArray = updateObjectProperty(
      walletList,
      selectedWalletIndex,
      0,
      'isWalletLocked',
      nextLocked,
    );
    dispatch(addWallet(newArray));
    Toast.show(
      nextLocked
        ? t('walletDetailsScreen.lockWalletOn')
        : t('walletDetailsScreen.lockWalletOff'),
    );
  };

  const openPhrase = () => {
    if (passcodeStatus?.length === 6) {
      props.navigation.navigate('EnterPasscodePhrase');
    } else {
      props.navigation.navigate('ShowWalletPhrase');
    }
  };

  const openPrivateKey = () => {
    if (global.passcodeStatus === 1) {
      props.navigation.navigate('EnterPrivateKey');
    } else {
      props.navigation.navigate('ShowWalletPrivateKey');
    }
  };

  const renderActionRow = ({icon, iconColor, title, subtitle, onPress, danger}) => (
    <AppTouchable
      onPress={onPress}
      style={[
        styles.actionRow,
        {backgroundColor: cardBg, borderColor, overflow: 'hidden'},
      ]}>
      <View style={[styles.actionInner, ROW_LTR, {flexDirection: rowDirection}]}>
        <View
          style={[
            styles.actionIconWrap,
            {
              backgroundColor: danger
                ? theme.theme === 'dark'
                  ? 'rgba(251, 63, 78, 0.15)'
                  : Colors.LIGHTRED
                : iconBg,
            },
          ]}>
          <Icon
            type={AppIcons.Feather}
            name={icon}
            size={18}
            color={danger ? Colors.RED : iconColor || Colors.PRIMARY}
          />
        </View>
        <View style={styles.actionTextWrap}>
          <Text
            style={[
              styles.actionTitle,
              {color: danger ? Colors.RED : theme.text, textAlign},
            ]}
            numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.actionSub, {textAlign}]} numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        <Icon
          type={AppIcons.Feather}
          name={isRtl ? 'chevron-left' : 'chevron-right'}
          size={20}
          color={Colors.GREY}
        />
      </View>
    </AppTouchable>
  );

  return (
      <View style={[styles.screen, {backgroundColor: theme.background}]}>
        <AppMainHeader name={t('walletDetailsScreen.title')} leftImage="backMain" />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          {/* Profile */}
          <View
            style={[
              styles.profileCard,
              {backgroundColor: cardBg, borderColor},
            ]}>
            <View style={[styles.walletIconWrap, {backgroundColor: iconBg}]}>
              <Icon
                type={AppIcons.MaterialIcons}
                name="account-balance-wallet"
                size={32}
                color={Colors.PRIMARY}
              />
            </View>
            <Text style={[styles.walletName, {color: theme.text, textAlign}]}>
              {name || t('walletDetailsScreen.title')}
            </Text>
            <View
              style={[
                styles.badge,
                {
                  backgroundColor:
                    theme.theme === 'dark' ? 'rgba(4, 89, 186, 0.2)' : Colors.CARDCOLOR,
                },
              ]}>
              <Text style={styles.badgeText}>
                {isMultiCoin
                  ? t('walletDetailsScreen.multiCoinWallet')
                  : t('walletDetailsScreen.singleCoinWallet')}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setEditModalVisible(true)}
              activeOpacity={0.7}
              style={[styles.editNameBtn, {borderColor: Colors.PRIMARY}]}>
              <Icon
                type={AppIcons.Feather}
                name="edit-2"
                size={14}
                color={Colors.PRIMARY}
              />
              <Text style={styles.editNameText}>{t('walletDetailsScreen.editName')}</Text>
            </TouchableOpacity>
          </View>

          {/* Details */}
          <Text style={[styles.sectionLabel, {color: Colors.GREY, textAlign}]}>
            {t('walletDetailsScreen.walletInfo')}
          </Text>
          <View
            style={[
              styles.infoCard,
              {backgroundColor: cardBg, borderColor},
            ]}>
            <View style={[styles.infoRow, ROW_LTR, {flexDirection: rowDirection}]}>
              <Text style={[styles.infoLabel, {textAlign}]}>
                {t('walletDetailsScreen.createdBy')}
              </Text>
              <Text
                style={[styles.infoValue, {color: theme.text, textAlign: endAlign}]}>
                {createdByLabel}
              </Text>
            </View>
          </View>

          {/* Security */}
          <Text style={[styles.sectionLabel, {color: Colors.GREY, textAlign}]}>
            {t('walletDetailsScreen.security')}
          </Text>
          <View style={styles.actionGroup}>
            {hasMnemonic &&
              renderActionRow({
                icon: 'file-text',
                title: t('walletDetailsScreen.recoveryPhraseTitle'),
                subtitle: t('walletDetailsScreen.recoveryPhraseSubtitle'),
                onPress: openPhrase,
              })}
            {showExportKey &&
              renderActionRow({
                icon: 'key',
                title: t('walletDetailsScreen.exportPrivateKeyTitle'),
                subtitle: t('walletDetailsScreen.exportPrivateKeySubtitle'),
                onPress: openPrivateKey,
              })}
          </View>

          {/* Wallet access — hide or lock instead of delete (Trust Wallet style) */}
          <Text style={[styles.sectionLabel, {color: Colors.GREY, textAlign}]}>
            {t('walletDetailsScreen.walletAccessSection')}
          </Text>
          <Text style={[styles.accessHint, {textAlign}]}>
            {t('walletDetailsScreen.hideWalletHint')}
          </Text>
          <View
            style={[
              styles.accessCard,
              {backgroundColor: cardBg, borderColor},
            ]}>
            <View
              style={[
                styles.lockRow,
                ROW_LTR,
                {flexDirection: rowDirection, borderBottomColor: borderColor},
              ]}>
              <View
                style={[
                  styles.actionIconWrap,
                  {backgroundColor: iconBg, marginEnd: 12},
                ]}>
                <Icon
                  type={AppIcons.Feather}
                  name="lock"
                  size={18}
                  color={Colors.PRIMARY}
                />
              </View>
              <View style={styles.actionTextWrap}>
                <Text style={[styles.actionTitle, {color: theme.text, textAlign}]}>
                  {t('walletDetailsScreen.lockWalletTitle')}
                </Text>
                <Text style={[styles.actionSub, {textAlign}]} numberOfLines={2}>
                  {t('walletDetailsScreen.lockWalletSubtitle')}
                </Text>
              </View>
              <ToggleSwitch
                isOn={walletLocked}
                onColor={theme.primary || Colors.PRIMARY}
                offColor={theme.theme === 'dark' ? '#374151' : '#CBD5E1'}
                circleColor={Colors.WHITE}
                size="medium"
                onToggle={toggleWalletLock}
              />
            </View>
            <AppTouchable
              onPress={() => setHideModalVisible(true)}
              style={styles.hideRow}>
              <View style={[styles.actionInner, ROW_LTR, {flexDirection: rowDirection}]}>
                <View
                  style={[
                    styles.actionIconWrap,
                    {
                      backgroundColor:
                        theme.theme === 'dark'
                          ? 'rgba(4, 89, 186, 0.22)'
                          : Colors.CARDCOLOR,
                    },
                  ]}>
                  <Icon
                    type={AppIcons.Feather}
                    name="eye-off"
                    size={18}
                    color={Colors.PRIMARY}
                  />
                </View>
                <View style={styles.actionTextWrap}>
                  <Text style={[styles.actionTitle, {color: theme.text, textAlign}]}>
                    {t('walletDetailsScreen.hideWalletButton')}
                  </Text>
                </View>
                <Icon
                  type={AppIcons.Feather}
                  name={isRtl ? 'chevron-left' : 'chevron-right'}
                  size={20}
                  color={Colors.GREY}
                />
              </View>
            </AppTouchable>
          </View>
        </ScrollView>

        {/* Edit name modal */}
        <Modal
          isVisible={editModalVisible}
          animationIn="fadeInUp"
          animationOut="fadeOutDown"
          backdropOpacity={0.45}
          onBackdropPress={() => setEditModalVisible(false)}
          onBackButtonPress={() => setEditModalVisible(false)}>
          <View
            style={[
              styles.modalCard,
              {backgroundColor: cardBg, borderColor},
            ]}>
            <View style={[styles.modalIconWrap, {backgroundColor: iconBg}]}>
              <Icon
                type={AppIcons.Feather}
                name="edit-2"
                size={22}
                color={Colors.PRIMARY}
              />
            </View>
            <Text style={[styles.modalTitle, {color: theme.text, textAlign}]}>
              {t('walletDetailsScreen.editWalletNameTitle')}
            </Text>
            <AppInput
              width="100%"
              backgroundColor={theme.background}
              fontColor={theme.text}
              fontSize={14}
              placeholderTextColor={Colors.GREY}
              value={name}
              onChangeText={setName}
              placeholder={t('walletDetailsScreen.walletNamePlaceholder')}
              borderWidth={1}
              borderColor={borderColor}
              borderRadius={12}
              height={50}
              alignSelf="center"
            />
            <AppButton
              width="100%"
              borderRadius={12}
              marginTop={16}
              alignSelf="center"
              fontSize={14}
              backgroundColor={theme.primary || Colors.PRIMARY}
              fontColor={Colors.WHITE}
              fontFamily={Fonts.semiBold}
              value={t('walletDetailsScreen.save')}
              onPress={editWalletName}
            />
            <TouchableOpacity
              onPress={() => setEditModalVisible(false)}
              style={styles.modalCancelBtn}
              activeOpacity={0.7}>
              <Text style={styles.modalCancelText}>{t('walletDetailsScreen.cancel')}</Text>
            </TouchableOpacity>
          </View>
        </Modal>

        {/* Hide wallet modal */}
        <Modal
          isVisible={hideModalVisible}
          animationIn="fadeInUp"
          animationOut="fadeOutDown"
          backdropOpacity={0.45}
          onBackdropPress={() => setHideModalVisible(false)}
          onBackButtonPress={() => setHideModalVisible(false)}>
          <View
            style={[
              styles.modalCard,
              {backgroundColor: cardBg, borderColor},
            ]}>
            <View style={[styles.modalIconWrap, {backgroundColor: iconBg}]}>
              <Icon
                type={AppIcons.Feather}
                name="eye-off"
                size={24}
                color={Colors.PRIMARY}
              />
            </View>
            <Text style={[styles.modalTitle, {color: theme.text, textAlign}]}>
              {t('walletDetailsScreen.hideWalletTitle')}
            </Text>
            <Text style={[styles.modalBody, {color: Colors.GREY, textAlign}]}>
              {t('walletDetailsScreen.hideWalletBody')}
            </Text>
            <AppButton
              width="100%"
              borderRadius={12}
              marginTop={16}
              alignSelf="center"
              fontSize={14}
              backgroundColor={theme.primary || Colors.PRIMARY}
              fontColor={Colors.WHITE}
              fontFamily={Fonts.semiBold}
              value={t('walletDetailsScreen.hideWalletButton')}
              onPress={hideWallet}
            />
            <TouchableOpacity
              onPress={() => setHideModalVisible(false)}
              style={styles.modalCancelBtn}
              activeOpacity={0.7}>
              <Text style={[styles.modalCancelText, {color: theme.text}]}>
                {t('walletDetailsScreen.cancel')}
              </Text>
            </TouchableOpacity>
          </View>
        </Modal>
      </View>
    );
};

export default ShowWalletDetails;

const styles = StyleSheet.create({
  topInset: {
    flex: 0,
    backgroundColor: Colors.PRIMARY,
  },
  screen: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 32,
  },
  profileCard: {
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  walletIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletName: {
    marginTop: 14,
    fontFamily: Fonts.Bold,
    fontSize: 20,
  },
  badge: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: Colors.PRIMARY,
  },
  editNameBtn: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  editNameText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.PRIMARY,
  },
  sectionLabel: {
    marginTop: 22,
    marginBottom: 8,
    marginStart: 4,
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  infoCard: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  infoRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoLabel: {
    flex: 1,
    fontFamily: Fonts.Medium,
    fontSize: 14,
    color: Colors.GREY,
  },
  infoValue: {
    flex: 1,
    fontFamily: Fonts.semiBold,
    fontSize: 14,
  },
  actionGroup: {
    gap: 8,
  },
  actionRow: {
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  actionInner: {
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  actionIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginEnd: 12,
  },
  actionTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  actionTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
  },
  actionSub: {
    marginTop: 2,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: Colors.GREY,
  },
  accessHint: {
    marginBottom: 10,
    marginStart: 4,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.GREY,
  },
  accessCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  lockRow: {
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  hideRow: {
    backgroundColor: 'transparent',
  },
  modalCard: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 22,
    alignItems: 'center',
  },
  modalIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontFamily: Fonts.Bold,
    fontSize: 18,
    marginBottom: 8,
  },
  modalBody: {
    fontFamily: Fonts.Medium,
    fontSize: 13,
    lineHeight: 20,
    paddingHorizontal: 4,
  },
  modalCancelBtn: {
    marginTop: 12,
    paddingVertical: 8,
  },
  modalCancelText: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.RED,
  },
});
