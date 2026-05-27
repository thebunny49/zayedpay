import React from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {useDirection} from '../../../localization/DirectionProvider';
import {stakingStyles as s} from '../theme/stakingTheme';

const StakingPoolCard = ({
  token,
  onStake,
  onPositions,
  connected,
}) => {
  const {t} = useTranslation();
  const {rowDirection, isRtl} = useDirection();
  const accent = token.accent || '#0459BA';
  const accentSoft = token.accentSoft || '#E8F1FF';
  const maxApy = token.maxApyPercent ?? token.plans?.[token.plans.length - 1]?.apyLabel?.replace('%', '') ?? '—';

  return (
    <View style={s.poolCard}>
      <View style={[s.poolHeader, {flexDirection: rowDirection}]}>
        <View style={[s.poolBadge, {backgroundColor: accentSoft, borderColor: accent}]}>
          <Text style={[s.poolBadgeText, {color: accent}]}>{token.symbol}</Text>
        </View>
        <View style={s.poolHeaderText}>
          <Text style={s.poolName}>{token.name}</Text>
          <Text style={s.poolSub}>
            {t('tokenStaking.poolSub', {symbol: token.symbol})}
          </Text>
        </View>
        <View style={s.poolApyWrap}>
          <Text style={s.poolApy}>{maxApy}%</Text>
          <Text style={s.poolApyLabel}>{t('staking.apyLabel')}</Text>
        </View>
      </View>

      <View style={[s.poolMetaRow, {flexDirection: rowDirection}]}>
        <View style={s.poolMetaItem}>
          <Text style={s.poolMetaLabel}>{t('staking.minStake')}</Text>
          <Text style={s.poolMetaValue}>
            {token.minStakeAmount} {token.symbol}
          </Text>
        </View>
        <View style={s.poolMetaDivider} />
        <View style={s.poolMetaItem}>
          <Text style={s.poolMetaLabel}>{t('staking.lockup')}</Text>
          <Text style={s.poolMetaValue}>{t('tokenStaking.lockupFixed')}</Text>
        </View>
        <View style={s.poolMetaDivider} />
        <View style={s.poolMetaItem}>
          <Text style={s.poolMetaLabel}>{t('staking.network')}</Text>
          <Text style={s.poolMetaValue}>{token.networkLabel || 'BSC'}</Text>
        </View>
      </View>

      <TouchableOpacity
        activeOpacity={0.9}
        style={[s.stakeBtn, {backgroundColor: accent, flexDirection: rowDirection}]}
        onPress={onStake}>
        <Text style={s.stakeBtnText}>
          {t('staking.stakeToken', {symbol: token.symbol})}
        </Text>
        <Icon
          type={AppIcons.Feather}
          name={isRtl ? 'arrow-left' : 'arrow-right'}
          size={16}
          color="#FFFFFF"
        />
      </TouchableOpacity>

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
