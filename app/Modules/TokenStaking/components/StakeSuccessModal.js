import React, {useContext} from 'react';
import {
  Modal,
  Pressable,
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
import {STAKING_COLORS} from '../theme/stakingTheme';
import {formatStakeAmountWithSymbol} from '../helpers/formatStakeAmount';

const shortHash = hash =>
  hash?.length > 14 ? `${hash.slice(0, 8)}...${hash.slice(-6)}` : hash || '—';

const DetailRow = ({label, value, textAlign, valueColor}) => (
  <View style={local.detailRow}>
    <Text style={[local.detailLabel, {textAlign}]}>{label}</Text>
    <Text
      style={[local.detailValue, {textAlign, color: valueColor || STAKING_COLORS.text}]}
      numberOfLines={2}
      ellipsizeMode="middle">
      {value}
    </Text>
  </View>
);

const StakeSuccessModal = ({
  visible,
  onClose,
  onViewPositions,
  tokenConfig,
  stakeInfo,
}) => {
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {rowDirection, textAlign} = useDirection();

  if (!visible) {
    return null;
  }

  const symbol = tokenConfig?.symbol || 'TOKEN';
  const plan = stakeInfo?.plan;
  const planLabel = plan
    ? plan.isBundle || plan.durationYears === 0
      ? `${t('tokenStaking.api.bundlePlan')} · ${plan.apyLabel} APY`
      : plan.durationYears
        ? `${t('tokenStaking.api.yearsLock', {count: plan.durationYears})} · ${plan.apyLabel} APY`
        : plan.months
          ? `${plan.months} ${t('tokenStaking.months')} · ${plan.apyLabel} APY`
          : `${plan.apyLabel} APY`
    : '—';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <Pressable style={local.overlayCenter} onPress={onClose}>
        <Pressable
          style={[local.card, {backgroundColor: theme.PrimaryCardColor}]}
          onPress={e => e.stopPropagation()}>
          <View style={local.successIconWrap}>
            <Icon
              type={AppIcons.Feather}
              name="check-circle"
              size={48}
              color={STAKING_COLORS.green}
            />
          </View>

          <Text style={[local.title, {textAlign}]}>
            {t('tokenStaking.stakeSuccessModal.title')}
          </Text>
          <Text style={[local.subtitle, {textAlign}]}>
            {t('tokenStaking.stakeSuccessModal.subtitle', {symbol})}
          </Text>

          {stakeInfo ? (
            <View style={local.detailsBox}>
              <DetailRow
                label={t('tokenStaking.stakeSuccessModal.amount')}
                value={formatStakeAmountWithSymbol(stakeInfo.amount, symbol)}
                textAlign={textAlign}
                valueColor={STAKING_COLORS.green}
              />
              <DetailRow
                label={t('tokenStaking.stakeSuccessModal.plan')}
                value={planLabel}
                textAlign={textAlign}
              />
              <DetailRow
                label={t('tokenStaking.stakeSuccessModal.token')}
                value={`${tokenConfig?.name || symbol} (${symbol})`}
                textAlign={textAlign}
              />
              <DetailRow
                label={t('tokenStaking.stakeSuccessModal.network')}
                value={tokenConfig?.networkLabel || 'BSC'}
                textAlign={textAlign}
              />
              {stakeInfo.hash ? (
                <DetailRow
                  label={t('tokenStaking.stakeSuccessModal.txHash')}
                  value={shortHash(stakeInfo.hash)}
                  textAlign={textAlign}
                />
              ) : null}
            </View>
          ) : null}

          <Text style={[local.hint, {textAlign}]}>
            {t('tokenStaking.stakeSuccessModal.hint')}
          </Text>

          <View style={[local.actions, {flexDirection: rowDirection}]}>
            <TouchableOpacity
              style={local.secondaryBtn}
              onPress={onClose}
              activeOpacity={0.85}>
              <Text style={local.secondaryBtnText}>
                {t('tokenStaking.stakeSuccessModal.done')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[local.primaryBtn, {flexDirection: rowDirection}]}
              onPress={onViewPositions}
              activeOpacity={0.9}>
              <Icon
                type={AppIcons.Feather}
                name="list"
                size={16}
                color="#FFFFFF"
              />
              <Text style={local.primaryBtnText}>
                {t('tokenStaking.viewPositions')}
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const local = StyleSheet.create({
  overlayCenter: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  successIconWrap: {
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontFamily: Fonts.Bold,
    fontSize: 20,
    color: STAKING_COLORS.text,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 6,
    fontFamily: Fonts.Medium,
    fontSize: 13,
    color: STAKING_COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  detailsBox: {
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: STAKING_COLORS.border,
  },
  detailRow: {
    paddingVertical: 8,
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
  hint: {
    marginTop: 12,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: STAKING_COLORS.textSub,
    lineHeight: 17,
  },
  actions: {
    marginTop: 16,
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: STAKING_COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontFamily: Fonts.Bold,
    fontSize: 14,
    color: STAKING_COLORS.text,
  },
  primaryBtn: {
    flex: 1.3,
    height: 48,
    borderRadius: 12,
    backgroundColor: STAKING_COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    fontFamily: Fonts.Bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
});

export default StakeSuccessModal;
