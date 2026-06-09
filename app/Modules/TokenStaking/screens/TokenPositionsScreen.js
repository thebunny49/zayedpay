import React, {useCallback, useContext, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import {useFocusEffect} from '@react-navigation/native';
import {ethers} from 'ethers';
import Toast from 'react-native-simple-toast';
import {useSelector} from 'react-redux';
import themeContext from '../../../Global/Theme/themeContext';
import AppMainHeader from '../../../Global/Components/AppMainHeader';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {useDirection} from '../../../localization/DirectionProvider';
import {getTokenConfig} from '../config/getTokenConfig';
import {useStakingConnection} from '../context/StakingConnectionContext';
import {getStakingCredentials} from '../helpers/stakingWalletCredentials';
import {getStakeService} from '../services/getStakeService';
import {
  formatStakeAmount,
  formatStakeAmountWithSymbol,
  formatStakeUnits,
} from '../helpers/formatStakeAmount';
import {stakingStyles as s, STAKING_COLORS} from '../theme/stakingTheme';

const formatDate = ts => {
  const d = new Date(Number(ts) * 1000);
  const pad = n => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

const getPositionSortRank = (pos, nowMs) => {
  const ended = nowMs >= pos.stakingEndTime * 1000;
  if (ended && !pos.withdrawn) {
    return 0;
  }
  if (!pos.withdrawn) {
    return 1;
  }
  return 2;
};

const sortPositionsForDisplay = (list, nowMs) =>
  [...list].sort((a, b) => {
    const rankDiff = getPositionSortRank(a, nowMs) - getPositionSortRank(b, nowMs);
    if (rankDiff !== 0) {
      return rankDiff;
    }
    return b.startDate - a.startDate;
  });

const formatTimeRemaining = (endSec, nowMs, withdrawn) => {
  if (withdrawn) {
    return '—';
  }
  const end = endSec * 1000;
  if (nowMs >= end) {
    return '';
  }
  const left = end - nowMs;
  const days = Math.floor(left / (1000 * 60 * 60 * 24));
  const hours = Math.floor((left % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  return `${days}d ${hours}h`;
};

const TokenPositionsScreen = ({route, navigation}) => {
  const tokenId = route?.params?.tokenId;
  const tokenConfig = useMemo(() => getTokenConfig(tokenId), [tokenId]);
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {connected} = useStakingConnection();
  const {rowDirection, textAlign, isRtl} = useDirection();
  const walletList = useSelector(state => state.walletReducer.walletList) || [];

  const [loading, setLoading] = useState(false);
  const [positions, setPositions] = useState([]);
  const [tick, setTick] = useState(Date.now());

  const sortedPositions = useMemo(
    () => sortPositionsForDisplay(positions, tick),
    [positions, tick],
  );

  const planLabel = planType => {
    const p = tokenConfig?.plans?.find(x => x.planType === planType);
    return p ? `${p.months} ${t('tokenStaking.months')} · ${p.apyLabel}` : `Plan ${planType}`;
  };

  const loadPositions = useCallback(async () => {
    if (!tokenConfig || !connected) {
      return;
    }
    const creds = getStakingCredentials(walletList, connected.walletIndex);
    if (!creds.ok) {
      return;
    }
    setLoading(true);
    try {
      const service = getStakeService(tokenId, {
        privKey: creds.privKey,
        userAddress: creds.address,
      });
      const res = await service.fetchAccountState();
      if (res.status) {
        setPositions(res.positions || []);
      }
    } catch (e) {
      console.log('loadPositions', e);
    } finally {
      setLoading(false);
    }
  }, [tokenConfig, connected, walletList, tokenId]);

  useFocusEffect(
    useCallback(() => {
      loadPositions();
      const id = setInterval(() => setTick(Date.now()), 30000);
      return () => clearInterval(id);
    }, [loadPositions]),
  );

  const onWithdraw = async index => {
    const creds = getStakingCredentials(walletList, connected.walletIndex);
    if (!creds.ok) {
      return;
    }
    setLoading(true);
    try {
      const service = getStakeService(tokenId, {
        privKey: creds.privKey,
        userAddress: creds.address,
      });
      const res = await service.withdraw(index);
      Toast.show(res.status ? t('tokenStaking.withdrawSuccess') : res.msg);
      if (res.status) {
        await loadPositions();
      }
    } finally {
      setLoading(false);
    }
  };

  if (!tokenConfig || !connected) {
    return (
      <View style={[s.container, {backgroundColor: theme.background}]}>
        <AppMainHeader name={t('tokenStaking.positionsTitle')} leftImage="backMain" />
        <View style={s.emptyWrap}>
          <Text style={s.emptyText}>{t('tokenStaking.connectRequired')}</Text>
        </View>
      </View>
    );
  }

  const accent = tokenConfig.accent || STAKING_COLORS.primary;

  return (
    <View style={[s.container, {backgroundColor: theme.background}]}>
      <AppMainHeader
        name={t('tokenStaking.positionsTitle', {symbol: tokenConfig.symbol})}
        leftImage="backMain"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scrollContent}>
        <View style={[s.detailCard, {flexDirection: rowDirection}]}>
          <View style={s.tokenIconWrap}>
            <Icon type={AppIcons.Feather} name="list" size={16} color="#2563EB" />
          </View>
          <View style={{flex: 1}}>
            <Text style={[s.detailTitle, {textAlign}]}>
              {t('tokenStaking.stakingList')}
            </Text>
            <Text style={[s.detailSubtitle, {textAlign}]}>
              {tokenConfig.symbol} · {tokenConfig.networkLabel}
            </Text>
          </View>
        </View>

        {loading && !positions.length ? (
          <ActivityIndicator color={accent} style={{marginTop: 16}} />
        ) : null}

        {!positions.length && !loading ? (
          <View style={s.emptyWrap}>
            <Icon type={AppIcons.Feather} name="inbox" size={32} color="#9CA3AF" />
            <Text style={s.emptyText}>{t('tokenStaking.noPositions')}</Text>
          </View>
        ) : null}

        {sortedPositions.map(pos => {
          const amount = formatStakeUnits(
            pos.stakedAmount,
            tokenConfig.decimals,
          );
          const reward = formatStakeUnits(
            pos.totalReward,
            tokenConfig.decimals,
          );
          const ended = tick >= pos.stakingEndTime * 1000;
          const canClaim = ended && !pos.withdrawn;
          const timeLeft = formatTimeRemaining(
            pos.stakingEndTime,
            tick,
            pos.withdrawn,
          );

          let statusLabel = t('tokenStaking.locked');
          let pillStyle = s.statusPillLocked;
          let textColor = '#92400E';

          if (pos.withdrawn) {
            statusLabel = t('tokenStaking.claimed');
            pillStyle = s.statusPillClaimed;
            textColor = STAKING_COLORS.textMuted;
          } else if (canClaim) {
            statusLabel = t('tokenStaking.readyClaim');
            pillStyle = s.statusPillClaim;
            textColor = STAKING_COLORS.green;
          }

          return (
            <View key={`pos-${pos.index}`} style={s.positionCard}>
              <View style={[s.positionHeader, {flexDirection: rowDirection}]}>
                <Text style={s.positionAmount} numberOfLines={1}>
                  {formatStakeAmountWithSymbol(amount, tokenConfig.symbol)}
                </Text>
                <View style={[s.statusPill, pillStyle]}>
                  <Text style={[s.statusText, {color: textColor}]}>{statusLabel}</Text>
                </View>
              </View>

              <View style={s.positionMetaGrid}>
                <View style={s.positionMetaCell}>
                  <Text style={s.poolMetaLabel}>{t('tokenStaking.planLabel')}</Text>
                  <Text style={s.poolMetaValue}>{planLabel(pos.planType)}</Text>
                </View>
                <View style={s.positionMetaCell}>
                  <Text style={s.poolMetaLabel}>{t('tokenStaking.reward')}</Text>
                  <Text style={[s.poolMetaValue, {color: STAKING_COLORS.green}]}>
                    {formatStakeAmount(reward, 4)}
                  </Text>
                </View>
                <View style={s.positionMetaCell}>
                  <Text style={s.poolMetaLabel}>{t('tokenStaking.start')}</Text>
                  <Text style={s.poolMetaValue}>{formatDate(pos.startDate)}</Text>
                </View>
                <View style={s.positionMetaCell}>
                  <Text style={s.poolMetaLabel}>{t('tokenStaking.end')}</Text>
                  <Text style={s.poolMetaValue}>
                    {formatDate(pos.stakingEndTime)}
                  </Text>
                </View>
                {!pos.withdrawn ? (
                  <View style={[s.positionMetaCell, {width: '100%'}]}>
                    <Text style={s.poolMetaLabel}>
                      {t('tokenStaking.timeRemaining')}
                    </Text>
                    <Text style={s.poolMetaValue}>
                      {ended ? t('tokenStaking.matured') : timeLeft}
                    </Text>
                  </View>
                ) : null}
              </View>

              <TouchableOpacity
                style={[
                  s.claimBtn,
                  {flexDirection: rowDirection},
                  !canClaim && s.claimBtnDisabled,
                ]}
                onPress={() => {
                  if (canClaim) {
                    onWithdraw(pos.index);
                  }
                }}
                disabled={loading || !canClaim}>
                <Icon
                  type={AppIcons.Feather}
                  name="download"
                  size={16}
                  color={canClaim ? '#FFF' : '#94A3B8'}
                />
                <Text
                  style={[
                    s.submitBtnText,
                    {marginStart: 8},
                    !canClaim && s.claimBtnTextDisabled,
                  ]}>
                  {pos.withdrawn ? t('tokenStaking.claimed') : t('tokenStaking.claim')}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })}

        <TouchableOpacity
          style={[s.stakeBtn, {backgroundColor: accent, marginTop: 8}]}
          onPress={() => navigation.navigate('TokenStake', {tokenId})}>
          <Text style={s.stakeBtnText}>
            {t('staking.stakeToken', {symbol: tokenConfig.symbol})}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default TokenPositionsScreen;
