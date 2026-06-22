import React from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {useDirection} from '../../../localization/DirectionProvider';
import {
  formatPoolLockupLabel,
  getPoolMaxApy,
  resolvePoolNetworkLabel,
} from '../helpers/formatPoolCardDetails';
import {stakingStyles as s} from '../theme/stakingTheme';

const StakingPoolCard = ({
  token,
  onStake,
  onPositions,
  connected,
  stakeEnabled = true,
}) => {
  const {t} = useTranslation();
  const {rowDirection, isRtl, textAlign} = useDirection();
  const accent = token.accent || '#0459BA';
  const accentSoft = token.accentSoft || '#E8F1FF';
  const plans = token.plans || [];
  const symbol = token.symbol || '—';
  const name = token.name || symbol;
  const maxApy = token.maxApyPercent ?? getPoolMaxApy(plans);
  const maxApyDisplay = maxApy != null && maxApy > 0 ? maxApy : '—';
  const minStake = token.minStakeAmount ?? 1;
  const lockupLabel = formatPoolLockupLabel(plans, t);
  const networkLabel = resolvePoolNetworkLabel(token);

  return (
    <View style={s.poolCard}>
      <View style={[s.poolHeader, {flexDirection: rowDirection}]}>
        <View style={[s.poolBadge, {backgroundColor: accentSoft, borderColor: accent}]}>
          <Text style={[s.poolBadgeText, {color: accent}]}>{symbol}</Text>
        </View>
        <View style={s.poolHeaderText}>
          <Text style={s.poolName}>{name}</Text>
          <Text style={s.poolSub}>
            {t('tokenStaking.poolSub', {symbol})}
          </Text>
        </View>
        <View style={s.poolApyWrap}>
          <Text style={s.poolApy}>{maxApyDisplay}%</Text>
          <Text style={s.poolApyLabel}>{t('staking.apyLabel')}</Text>
        </View>
      </View>

      <View style={[s.poolMetaRow, {flexDirection: rowDirection}]}>
        <View style={s.poolMetaItem}>
          <Text style={[s.poolMetaLabel, {textAlign}]}>{t('staking.minStake')}</Text>
          <Text style={[s.poolMetaValue, {textAlign}]}>
            {minStake} {symbol}
          </Text>
        </View>
        <View style={s.poolMetaDivider} />
        <View style={s.poolMetaItem}>
          <Text style={[s.poolMetaLabel, {textAlign}]}>{t('staking.lockup')}</Text>
          <Text style={[s.poolMetaValue, {textAlign}]} numberOfLines={2}>
            {lockupLabel}
          </Text>
        </View>
        <View style={s.poolMetaDivider} />
        <View style={s.poolMetaItem}>
          <Text style={[s.poolMetaLabel, {textAlign}]}>{t('staking.network')}</Text>
          <Text style={[s.poolMetaValue, {textAlign}]}>{networkLabel}</Text>
        </View>
      </View>

      {stakeEnabled ? (
        <TouchableOpacity
          activeOpacity={0.9}
          style={[s.stakeBtn, {backgroundColor: accent, flexDirection: rowDirection}]}
          onPress={onStake}>
          <Text style={s.stakeBtnText}>
            {t('staking.stakeToken', {symbol})}
          </Text>
          <Icon
            type={AppIcons.Feather}
            name={isRtl ? 'arrow-left' : 'arrow-right'}
            size={16}
            color="#FFFFFF"
          />
        </TouchableOpacity>
      ) : null}

      {connected ? (
        <TouchableOpacity
          activeOpacity={0.85}
          style={s.secondaryOutlineBtn}
          onPress={onPositions}>
          <Text style={s.secondaryOutlineBtnText}>{t('tokenStaking.myPositions')}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

export default StakingPoolCard;
