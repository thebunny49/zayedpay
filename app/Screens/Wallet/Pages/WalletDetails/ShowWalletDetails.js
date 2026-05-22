import React, {useContext, useMemo, useState} from 'react';
import {
  View,
  SafeAreaView,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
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
import {
  checkArraysEqual,
  updateObjectProperty,
} from '../../../../Global/Helper/HelperJSFunc';
import {useDirection} from '../../../../localization/DirectionProvider';

const ROW_LTR = {flexDirection: 'row', direction: 'ltr'};

const ShowWalletDetails = props => {
  const theme = useContext(themeContext);
  const dispatch = useDispatch();
  const {rowDirection, textAlign, isRtl} = useDirection();
  const endAlign = isRtl ? 'flex-start' : 'flex-end';

  const selectedWalletNameDetails = useSelector(
    state => state.walletNameEditReducer.walletName,
  );
  const walletList = useSelector(state => state.walletReducer.walletList);
  const passcodeStatus = useSelector(state => state.passcodeReducer.passcode);

  const walletItem = selectedWalletNameDetails?.item || {};
  const isMultiCoin = walletItem?.walletType === 'multicoin';
  const hasMnemonic =
    !isEmpty(walletItem?.mnemonic) && walletItem?.mnemonic !== '';
  const showExportKey =
    walletItem?.walletType && walletItem?.walletType !== 'multicoin';

  const [name, setName] = useState(walletItem?.walletName || '');
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [removeModel, setRemoveModel] = useState(false);

  const cardBg = theme.PrimaryCardColor || theme.cardBackground;
  const borderColor =
    theme.theme === 'dark' ? '#2D3440' : '#E8ECF2';
  const iconBg =
    theme.theme === 'dark' ? 'rgba(4, 89, 186, 0.22)' : Colors.CARDCOLOR;

  const createdByLabel = useMemo(
    () => (hasMnemonic ? 'Mnemonic phrase' : 'Private key'),
    [hasMnemonic],
  );

  const editWalletName = () => {
    const selectedWalletIndex =
      selectedWalletNameDetails?.selectedIndexForEditName;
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

  const deleteWallet = () => {
    const selectedWalletIndex =
      selectedWalletNameDetails?.selectedIndexForEditName;

    if (walletList?.length !== 1) {
      const selectedWalletArr = walletList[selectedWalletIndex];
      saveSelectedWalletIndex(
        selectedWalletNameDetails.selectedIndexForEditName !== 0
          ? selectedWalletNameDetails.selectedIndexForEditName - 1
          : 0,
      );
      const newArray = walletList.filter(
        arr => !checkArraysEqual(arr, selectedWalletArr),
      );
      dispatch(addWallet(newArray));
      setRemoveModel(false);
      props.navigation.goBack();
    } else {
      setRemoveModel(false);
      props.navigation.navigate('Logout');
    }
  };

  const saveSelectedWalletIndex = index => {
    dispatch(setWalletIndex(index));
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
    <>
      <SafeAreaView style={styles.topInset} />
      <SafeAreaView style={[styles.screen, {backgroundColor: theme.background}]}>
        <AppMainHeader name="Wallet" leftImage="backMain" />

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
              {name || 'Wallet'}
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
                {isMultiCoin ? 'Multi-coin wallet' : 'Single-coin wallet'}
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
              <Text style={styles.editNameText}>Edit name</Text>
            </TouchableOpacity>
          </View>

          {/* Details */}
          <Text style={[styles.sectionLabel, {color: Colors.GREY, textAlign}]}>
            Wallet info
          </Text>
          <View
            style={[
              styles.infoCard,
              {backgroundColor: cardBg, borderColor},
            ]}>
            <View style={[styles.infoRow, ROW_LTR, {flexDirection: rowDirection}]}>
              <Text style={[styles.infoLabel, {textAlign}]}>Created by</Text>
              <Text
                style={[styles.infoValue, {color: theme.text, textAlign: endAlign}]}>
                {createdByLabel}
              </Text>
            </View>
          </View>

          {/* Security */}
          <Text style={[styles.sectionLabel, {color: Colors.GREY, textAlign}]}>
            Security
          </Text>
          <View style={styles.actionGroup}>
            {hasMnemonic &&
              renderActionRow({
                icon: 'file-text',
                title: 'Recovery phrase',
                subtitle: 'View your 12/24 word mnemonic',
                onPress: openPhrase,
              })}
            {showExportKey &&
              renderActionRow({
                icon: 'key',
                title: 'Export private key',
                subtitle: 'Show key for this wallet',
                onPress: openPrivateKey,
              })}
          </View>

          {/* Danger */}
          <Text style={[styles.sectionLabel, {color: Colors.GREY, textAlign}]}>
           Delete Wallet
          </Text>
          <Text style={[styles.deleteHint, {textAlign}]}>
            {walletList?.length === 1
              ? 'Removing your only wallet will log you out.'
              : 'This wallet will be removed from the app.'}
          </Text>
          <AppTouchable
            onPress={() => setRemoveModel(true)}
            style={[
              styles.deleteBtn,
              ROW_LTR,
              {
                flexDirection: rowDirection,
                backgroundColor: theme.background,
                borderColor: Colors.RED,
                overflow: 'hidden',
              },
            ]}>
            <Icon
              type={AppIcons.Feather}
              name="trash-2"
              size={20}
              color={Colors.RED}
            />
            <Text style={styles.deleteBtnText}>Delete wallet</Text>
          </AppTouchable>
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
              Edit wallet name
            </Text>
            <AppInput
              width="100%"
              backgroundColor={theme.background}
              fontColor={theme.text}
              fontSize={14}
              placeholderTextColor={Colors.GREY}
              value={name}
              onChangeText={setName}
              placeholder="Wallet name"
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
              value="Save"
              onPress={editWalletName}
            />
            <TouchableOpacity
              onPress={() => setEditModalVisible(false)}
              style={styles.modalCancelBtn}
              activeOpacity={0.7}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </Modal>

        {/* Delete modal */}
        <Modal
          isVisible={removeModel}
          animationIn="fadeInUp"
          animationOut="fadeOutDown"
          backdropOpacity={0.45}
          onBackdropPress={() => setRemoveModel(false)}
          onBackButtonPress={() => setRemoveModel(false)}>
          <View
            style={[
              styles.modalCard,
              {backgroundColor: cardBg, borderColor},
            ]}>
            <View
              style={[
                styles.modalIconWrap,
                {
                  backgroundColor:
                    theme.theme === 'dark'
                      ? 'rgba(251, 63, 78, 0.15)'
                      : Colors.LIGHTRED,
                },
              ]}>
              <Icon
                type={AppIcons.Feather}
                name="alert-triangle"
                size={24}
                color={Colors.RED}
              />
            </View>
            <Text style={[styles.modalTitle, {color: theme.text, textAlign}]}>
              Delete wallet?
            </Text>
            <Text style={[styles.modalBody, {color: Colors.GREY, textAlign}]}>
              {walletList?.length === 1
                ? 'This is your only wallet. Deleting it will log you out and clear local data.'
                : 'This cannot be undone. Make sure you have backed up your recovery phrase or private key.'}
            </Text>
            <AppButton
              width="100%"
              borderRadius={12}
              marginTop={16}
              alignSelf="center"
              fontSize={14}
              backgroundColor={Colors.RED}
              fontColor={Colors.WHITE}
              fontFamily={Fonts.semiBold}
              value="Delete wallet"
              onPress={deleteWallet}
            />
            <TouchableOpacity
              onPress={() => setRemoveModel(false)}
              style={styles.modalCancelBtn}
              activeOpacity={0.7}>
              <Text style={[styles.modalCancelText, {color: theme.text}]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </Modal>
      </SafeAreaView>
    </>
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
  deleteHint: {
    marginBottom: 10,
    marginStart: 4,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.GREY,
  },
  deleteBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  deleteBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 16,
    color: Colors.RED,
    letterSpacing: 0.2,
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
