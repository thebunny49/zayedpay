import React, {useCallback, useContext, useState} from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import Toast from 'react-native-simple-toast';
import themeContext from '../../../Global/Theme/themeContext';
import AppMainHeader from '../../../Global/Components/AppMainHeader';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {useDirection} from '../../../localization/DirectionProvider';
import {useStakingConnection} from '../context/StakingConnectionContext';
import {
  claimApiStake,
  fetchApiStakesForWalletSlot,
} from '../services/apiStakeService';
import {formatStakeAmount} from '../helpers/formatStakeAmount';
import {
  canClaimPosition,
  formatTimeRemaining,
  getPositionStatusMeta,
  isPositionClaimed,
} from '../helpers/stakingPositionStatus';
import {stakingStyles as s, STAKING_COLORS} from '../theme/stakingTheme';

const formatDate = value => {
  if (!value) {
    return '—';
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    return '—';
  }
  return d.toLocaleDateString();
};

const formatLockup = (record, t) => {
  const years = Number(record?.durationYears ?? 0);
  if (years === 0) {
    return t('tokenStaking.api.bundlePlan');
  }
  return t('tokenStaking.api.yearsLock', {count: years});
};

const statusPillStyles = {
  locked: s.statusPillLocked,
  claim: s.statusPillClaim,
  claimed: s.statusPillClaimed,
};

const ApiPositionsScreen = ({route}) => {
  const filterSymbol = route?.params?.symbol;
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const navigation = useNavigation();
  const {rowDirection, textAlign, isRtl} = useDirection();
  const {connected} = useStakingConnection();
  const walletList = useSelector(state => state.walletReducer.walletList) || [];

  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState([]);
  const [claimingId, setClaimingId] = useState(null);
  const [tick, setTick] = useState(Date.now());

  const loadRecords = useCallback(async () => {
    if (connected?.walletIndex == null) {
      setRecords([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetchApiStakesForWalletSlot(
        walletList,
        connected.walletIndex,
      );
      let rows = res?.data || [];
      if (filterSymbol) {
        rows = rows.filter(
          r =>
            String(r?.currencySymbol || '').toUpperCase() ===
            String(filterSymbol).toUpperCase(),
        );
      }
      setRecords(rows);
    } catch (e) {
      console.log('ApiPositions load', e);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [connected?.walletIndex, filterSymbol, walletList]);

  useFocusEffect(
    useCallback(() => {
      loadRecords();
      const id = setInterval(() => setTick(Date.now()), 60000);
      return () => clearInterval(id);
    }, [loadRecords]),
  );

  const onClaim = async record => {
    if (!connected?.address || claimingId) {
      return;
    }
    setClaimingId(record.recordId);
    try {
      const res = await claimApiStake({
        record,
        walletAddress: record.walletAddress || connected.address,
      });
      if (res.status) {
        const payout = res.data?.totalPayout;
        const symbol = record.currencySymbol || filterSymbol || '';
        Toast.show(
          payout != null
            ? t('tokenStaking.claimSuccess', {
                amount: formatStakeAmount(payout),
                symbol,
              })
            : t('tokenStaking.withdrawSuccess'),
        );
        await loadRecords();
      } else {
        Toast.show(res.msg || t('tokenStaking.claimFailed'));
      }
    } finally {
      setClaimingId(null);
    }
  };

  if (!connected) {
    return (
      <View style={[s.container, {backgroundColor: theme.background}]}>
        <AppMainHeader
          name={t('tokenStaking.positionsTitle', {symbol: filterSymbol || ''})}
          leftImage="backMain"
        />
        <View style={s.emptyWrap}>
          <Text style={s.emptyText}>{t('tokenStaking.connectRequired')}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[s.container, {backgroundColor: theme.background}]}>
      <AppMainHeader
        name={t('tokenStaking.positionsTitle', {
          symbol: filterSymbol || t('tokenStaking.api.allTokens'),
        })}
        leftImage="backMain"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scrollContent}>
        {loading ? (
          <ActivityIndicator
            color={STAKING_COLORS.primary}
            style={{marginTop: 24}}
          />
        ) : records.length === 0 ? (
          <View style={s.emptyWrap}>
            <Text style={s.emptyText}>{t('tokenStaking.noPositions')}</Text>
          </View>
        ) : (
          records.map(record => {
            const symbol = record.currencySymbol || filterSymbol || '';
            const statusMeta = getPositionStatusMeta(record, t, tick);
            const canClaim = canClaimPosition(record, tick);
            const timeLeft = formatTimeRemaining(record, tick);
            const claimed = isPositionClaimed(record);
            const isClaiming = claimingId === record.recordId;

            return (
              <View key={record.recordId || record.txHash} style={s.positionCard}>
                <View style={[s.positionHeader, {flexDirection: rowDirection}]}>
                  <View style={s.tokenIconWrap}>
                    <Text
                      style={{
                        fontFamily: 'System',
                        fontWeight: '700',
                        color: '#2563EB',
                      }}>
                      {symbol.slice(0, 3)}
                    </Text>
                  </View>
                  <View style={{flex: 1}}>
                    <Text style={[s.positionAmount, {textAlign}]}>
                      {formatStakeAmount(record.amount)} {symbol}
                    </Text>
                    <Text style={[s.detailSubtitle, {textAlign}]}>
                      {record.tokenName || symbol}
                    </Text>
                  </View>
                  <View
                    style={[
                      s.statusPill,
                      statusPillStyles[statusMeta.pillStyle],
                    ]}>
                    <Text
                      style={[s.statusText, {color: statusMeta.textColor}]}>
                      {statusMeta.label}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    s.poolMetaRow,
                    {flexDirection: rowDirection, marginTop: 12},
                  ]}>
                  <View style={s.poolMetaItem}>
                    <Text style={s.poolMetaLabel}>{t('tokenStaking.planLabel')}</Text>
                    <Text style={s.poolMetaValue}>{formatLockup(record, t)}</Text>
                  </View>
                  <View style={s.poolMetaDivider} />
                  <View style={s.poolMetaItem}>
                    <Text style={s.poolMetaLabel}>{t('staking.apyLabel')}</Text>
                    <Text style={[s.poolMetaValue, {color: STAKING_COLORS.green}]}>
                      {record.apyPercentage}%
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    s.poolMetaRow,
                    {flexDirection: rowDirection, marginTop: 8},
                  ]}>
                  <View style={s.poolMetaItem}>
                    <Text style={s.poolMetaLabel}>{t('tokenStaking.start')}</Text>
                    <Text style={s.poolMetaValue}>
                      {formatDate(record.startDate)}
                    </Text>
                  </View>
                  <View style={s.poolMetaDivider} />
                  <View style={s.poolMetaItem}>
                    <Text style={s.poolMetaLabel}>{t('tokenStaking.end')}</Text>
                    <Text style={s.poolMetaValue}>
                      {formatDate(record.maturityDate)}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    s.poolMetaRow,
                    {flexDirection: rowDirection, marginTop: 8},
                  ]}>
                  <View style={s.poolMetaItem}>
                    <Text style={s.poolMetaLabel}>{t('tokenStaking.reward')}</Text>
                    <Text style={[s.poolMetaValue, {color: STAKING_COLORS.green}]}>
                      {formatStakeAmount(record.expectedReturn)} {symbol}
                    </Text>
                  </View>
                  {!claimed ? (
                    <>
                      <View style={s.poolMetaDivider} />
                      <View style={s.poolMetaItem}>
                        <Text style={s.poolMetaLabel}>
                          {t('tokenStaking.timeRemaining')}
                        </Text>
                        <Text style={s.poolMetaValue}>
                          {canClaim
                            ? t('tokenStaking.matured')
                            : timeLeft || '—'}
                        </Text>
                      </View>
                    </>
                  ) : null}
                </View>

                {!claimed ? (
                  <TouchableOpacity
                    activeOpacity={canClaim ? 0.9 : 1}
                    disabled={!canClaim || isClaiming}
                    style={[
                      s.claimBtn,
                      {flexDirection: rowDirection},
                      (!canClaim || isClaiming) && s.claimBtnDisabled,
                    ]}
                    onPress={() => onClaim(record)}>
                    {isClaiming ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <>
                        <Icon
                          type={AppIcons.Feather}
                          name="gift"
                          size={16}
                          color={canClaim ? '#FFFFFF' : '#94A3B8'}
                        />
                        <Text
                          style={[
                            s.submitBtnText,
                            {marginStart: 8},
                            !canClaim && s.claimBtnTextDisabled,
                          ]}>
                          {t('tokenStaking.claim')}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                ) : null}
              </View>
            );
          })
        )}

        {filterSymbol ? (
          <TouchableOpacity
            style={[s.secondaryOutlineBtn, {marginTop: 14}]}
            onPress={() => navigation.goBack()}>
            <Text style={s.secondaryOutlineBtnText}>
              {t('stakingDetail.backToPools')}
            </Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </View>
  );
};

export default ApiPositionsScreen;
