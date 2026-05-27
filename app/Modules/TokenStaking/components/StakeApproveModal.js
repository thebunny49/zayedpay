import React, {useContext} from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import themeContext from '../../../Global/Theme/themeContext';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {useDirection} from '../../../localization/DirectionProvider';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {stakingStyles as s, STAKING_COLORS} from '../theme/stakingTheme';
import {formatStakeAmountWithSymbol} from '../helpers/formatStakeAmount';

const shortAddress = addr =>
  addr?.length > 12 ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : addr || '—';

const formatCap = cap => {
  const n = Number(String(cap || '0').replace(/,/g, ''));
  if (!Number.isFinite(n)) {
    return String(cap || '0');
  }
  return n.toLocaleString('en-US');
};

const DetailRow = ({label, value, hint, textAlign, valueColor}) => (
  <View style={local.detailRow}>
    <Text style={[local.detailLabel, {textAlign}]}>{label}</Text>
    <Text
      style={[local.detailValue, {textAlign, color: valueColor || STAKING_COLORS.text}]}
      numberOfLines={2}
      ellipsizeMode="middle">
      {value}
    </Text>
    {hint ? (
      <Text style={[local.detailHint, {textAlign}]}>{hint}</Text>
    ) : null}
  </View>
);

const StakeApproveModal = ({
  visible,
  onClose,
  onConfirm,
  loading,
  tokenConfig,
  walletAddress,
  balanceHuman,
}) => {
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {rowDirection, textAlign, isRtl} = useDirection();

  if (!tokenConfig) {
    return null;
  }

  const symbol = tokenConfig.symbol || 'SRN';
  const capHuman = tokenConfig.approveCapHuman || '1000000';
  const allowanceText = `${formatCap(capHuman)} ${symbol}`;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={loading ? undefined : onClose}>
      <Pressable
        style={s.modalOverlay}
        onPress={loading ? undefined : onClose}>
        <Pressable
          style={[s.modalSheet, local.sheet, {backgroundColor: theme.PrimaryCardColor}]}
          onPress={e => e.stopPropagation()}>
          <View style={[local.headerRow, {flexDirection: rowDirection}]}>
            <View style={local.headerIcon}>
              <Icon
                type={AppIcons.Feather}
                name="unlock"
                size={20}
                color={STAKING_COLORS.primary}
              />
            </View>
            <View style={{flex: 1, minWidth: 0}}>
              <Text style={[s.modalTitle, {textAlign, marginBottom: 4}]}>
                {t('tokenStaking.approveModal.title', {symbol})}
              </Text>
              <Text style={[local.subtitle, {textAlign}]}>
                {t('tokenStaking.approveModal.subtitle')}
              </Text>
            </View>
          </View>

          <ScrollView
            style={local.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">
            <DetailRow
              label={t('tokenStaking.approveModal.token')}
              value={`${tokenConfig.name} (${symbol})`}
              textAlign={textAlign}
            />
            <DetailRow
              label={t('tokenStaking.approveModal.network')}
              value={tokenConfig.networkLabel || 'BSC'}
              textAlign={textAlign}
            />
            <DetailRow
              label={t('tokenStaking.approveModal.wallet')}
              value={shortAddress(walletAddress)}
              hint={walletAddress}
              textAlign={textAlign}
            />
            {balanceHuman != null ? (
              <DetailRow
                label={t('tokenStaking.availableBalance')}
                value={formatStakeAmountWithSymbol(balanceHuman, symbol)}
                textAlign={textAlign}
              />
            ) : null}
            <DetailRow
              label={t('tokenStaking.approveModal.spender')}
              value={shortAddress(tokenConfig.stakingAddress)}
              hint={t('tokenStaking.approveModal.spenderHint')}
              textAlign={textAlign}
            />
            <DetailRow
              label={t('tokenStaking.approveModal.allowance')}
              value={allowanceText}
              hint={t('tokenStaking.approveModal.allowanceHint')}
              textAlign={textAlign}
              valueColor={STAKING_COLORS.primary}
            />
            <DetailRow
              label={t('tokenStaking.approveModal.purpose')}
              value={t('tokenStaking.approveModal.purposeValue', {symbol})}
              textAlign={textAlign}
            />
            <DetailRow
              label={t('tokenStaking.approveModal.gas')}
              value={t('tokenStaking.approveModal.gasValue')}
              textAlign={textAlign}
            />

            <View style={local.noteBox}>
              <Icon
                type={AppIcons.Feather}
                name="info"
                size={14}
                color={STAKING_COLORS.primary}
              />
              <Text style={[local.noteText, {textAlign, marginStart: isRtl ? 0 : 8, marginEnd: isRtl ? 8 : 0}]}>
                {t('tokenStaking.approveModal.disclaimer')}
              </Text>
            </View>
          </ScrollView>

          <View style={[local.actions, {flexDirection: rowDirection}]}>
            <TouchableOpacity
              style={[local.cancelBtn, loading && local.btnDisabled]}
              onPress={onClose}
              disabled={loading}
              activeOpacity={0.85}>
              <Text style={local.cancelBtnText}>
                {t('tokenStaking.approveModal.cancel')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                local.confirmBtn,
                {flexDirection: rowDirection},
                loading && local.btnDisabled,
              ]}
              onPress={onConfirm}
              disabled={loading}
              activeOpacity={0.9}>
              {loading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Icon
                    type={AppIcons.Feather}
                    name="check"
                    size={16}
                    color="#FFFFFF"
                  />
                  <Text style={local.confirmBtnText}>
                    {t('tokenStaking.approveModal.confirm')}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const local = StyleSheet.create({
  sheet: {
    maxHeight: '88%',
  },
  headerRow: {
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F1FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginEnd: 12,
  },
  subtitle: {
    fontFamily: Fonts.Medium,
    fontSize: 13,
    color: STAKING_COLORS.textMuted,
    lineHeight: 18,
  },
  scroll: {
    maxHeight: 340,
    marginTop: 4,
  },
  detailRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: STAKING_COLORS.border,
  },
  detailLabel: {
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: STAKING_COLORS.textMuted,
  },
  detailValue: {
    marginTop: 4,
    fontFamily: Fonts.Bold,
    fontSize: 14,
  },
  detailHint: {
    marginTop: 4,
    fontFamily: Fonts.Medium,
    fontSize: 11,
    color: STAKING_COLORS.textSub,
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F0F7FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  noteText: {
    flex: 1,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: '#1E40AF',
    lineHeight: 17,
  },
  actions: {
    marginTop: 16,
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: STAKING_COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontFamily: Fonts.Bold,
    fontSize: 14,
    color: STAKING_COLORS.text,
  },
  confirmBtn: {
    flex: 1.2,
    height: 48,
    borderRadius: 12,
    backgroundColor: STAKING_COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  confirmBtnText: {
    fontFamily: Fonts.Bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  btnDisabled: {
    opacity: 0.6,
  },
});

export default StakeApproveModal;
