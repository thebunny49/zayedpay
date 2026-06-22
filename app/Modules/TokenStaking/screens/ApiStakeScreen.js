import React, {useCallback, useContext, useMemo, useRef, useState} from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import {useFocusEffect} from '@react-navigation/native';
import Toast from 'react-native-simple-toast';
import {useSelector} from 'react-redux';
import themeContext from '../../../Global/Theme/themeContext';
import AppMainHeader from '../../../Global/Components/AppMainHeader';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {useDirection} from '../../../localization/DirectionProvider';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {useStakingConnection} from '../context/StakingConnectionContext';
import StakePlanModal from '../components/StakePlanModal';
import StakeSuccessModal from '../components/StakeSuccessModal';
import {stakingStyles as s, STAKING_COLORS} from '../theme/stakingTheme';
import {findWalletTokenForPool} from '../helpers/findWalletTokenForPool';
import {
  executeApiStake,
  fetchApiStakesForWalletSlot,
  fetchApiTokenBalance,
  fetchStakingAdminWalletForTokenType,
} from '../services/apiStakeService';
import {
  formatStakeAmount,
  formatStakeAmountWithSymbol,
  STAKE_DISPLAY_DECIMALS,
} from '../helpers/formatStakeAmount';

const local = StyleSheet.create({
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  statLabel: {
    fontFamily: Fonts.Medium,
    fontSize: 13,
    color: '#6B7280',
    flex: 1,
    marginEnd: 8,
  },
  statValue: {
    fontFamily: Fonts.Bold,
    fontSize: 16,
    color: '#0F4CA6',
    flexShrink: 1,
    maxWidth: '58%',
    textAlign: 'right',
  },
  balanceCard: {
    marginTop: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  balanceMain: {
    fontFamily: Fonts.Bold,
    fontSize: 22,
    color: '#10B981',
  },
  balanceSub: {
    marginTop: 4,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: '#64748B',
  },
  planRowWrap: {
    marginTop: 12,
  },
  summaryBox: {
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  headerTitleWrap: {
    flex: 1,
    minWidth: 0,
    marginEnd: 8,
  },
});

const formatLockup = (plan, t) => {
  if (plan?.isBundle || plan?.flexible || plan?.durationYears === 0) {
    return t('tokenStaking.api.bundlePlan');
  }
  if (plan?.durationYears) {
    return t('tokenStaking.api.yearsLock', {count: plan.durationYears});
  }
  if (plan?.months) {
    return `${plan.months} ${t('tokenStaking.months')}`;
  }
  return t('tokenStaking.lockupFixed');
};

const ApiStakeScreen = ({route, navigation}) => {
  const pool = route?.params?.pool;
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {connected} = useStakingConnection();
  const {rowDirection, textAlign} = useDirection();

  const walletList = useSelector(state => state.walletReducer.walletList) || [];
  const walletListRef = useRef(walletList);
  walletListRef.current = walletList;
  const adminWalletRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [amount, setAmount] = useState('');
  const [planType, setPlanType] = useState(pool?.plans?.[0]?.planType ?? 1);
  const [bundleDuration, setBundleDuration] = useState(5);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [stakeSuccess, setStakeSuccess] = useState(null);
  const [balanceHuman, setBalanceHuman] = useState('0');
  const [totalStakedHuman, setTotalStakedHuman] = useState('0');

  const symbol = pool?.symbol || 'TOKEN';
  const networkLabel = pool?.networkLabel || 'BSC';
  const accent = pool?.accent || STAKING_COLORS.primary;

  const selectedPlan = useMemo(
    () => pool?.plans?.find(p => p.planType === planType),
    [pool, planType],
  );

  const lockupDisplay = useMemo(() => {
    if (!selectedPlan) {
      return '—';
    }
    if (selectedPlan?.durationYears === 0) {
      return t('tokenStaking.api.yearsLock', {count: bundleDuration});
    }
    return formatLockup(selectedPlan, t);
  }, [bundleDuration, selectedPlan, t]);

  const apyDisplay = useMemo(() => {
    if (!selectedPlan) {
      return '—';
    }
    if (selectedPlan.durationYears === 0 && selectedPlan.apyDetails) {
      const bundleApy = selectedPlan.apyDetails[String(bundleDuration)];
      if (bundleApy != null && Number.isFinite(Number(bundleApy))) {
        return String(bundleApy);
      }
    }
    return selectedPlan.apyLabel?.replace('%', '') || '—';
  }, [bundleDuration, selectedPlan]);

  const apyLabelDisplay = useMemo(() => {
    if (!selectedPlan) {
      return '—';
    }
    if (apyDisplay && apyDisplay !== '—') {
      return `${apyDisplay}%`;
    }
    return selectedPlan.apyLabel || '—';
  }, [apyDisplay, selectedPlan]);

  const onAmountChange = useCallback(text => {
    const cleaned = text.replace(/,/g, '.').replace(/[^0-9.]/g, '');
    const dot = cleaned.indexOf('.');
    if (dot === -1) {
      setAmount(cleaned);
      return;
    }
    const whole = cleaned.slice(0, dot);
    const frac = cleaned.slice(dot + 1).slice(0, STAKE_DISPLAY_DECIMALS);
    if (cleaned.endsWith('.') && !frac.length) {
      setAmount(`${whole}.`);
      return;
    }
    setAmount(frac.length ? `${whole}.${frac}` : whole);
  }, []);

  const loadState = useCallback(async () => {
    if (!pool || connected?.walletIndex == null) {
      setInitialLoading(false);
      return;
    }
    try {
      const tokenRow = findWalletTokenForPool(
        walletListRef.current,
        connected.walletIndex,
        pool,
      );

      if (tokenRow) {
        const cachedBal =
          parseFloat(tokenRow.accurateBal ?? tokenRow.balance) || 0;
        if (cachedBal > 0) {
          setBalanceHuman(formatStakeAmount(cachedBal));
        }
      } else {
        setBalanceHuman('0');
      }

      const [adminRes, stakesRes, balRes] = await Promise.all([
        fetchStakingAdminWalletForTokenType(pool),
        fetchApiStakesForWalletSlot(
          walletListRef.current,
          connected.walletIndex,
        ),
        tokenRow ? fetchApiTokenBalance(tokenRow, pool) : Promise.resolve(null),
      ]);
      adminWalletRef.current = adminRes?.data || null;

      if (balRes?.balanceHuman != null) {
        setBalanceHuman(formatStakeAmount(balRes.balanceHuman));
      }

      let stakedSum = 0;
      (stakesRes?.data || [])
        .filter(
          r =>
            r?.status === 'Active' &&
            String(r?.currencySymbol || '').toUpperCase() ===
              String(symbol).toUpperCase(),
        )
        .forEach(r => {
          stakedSum += parseFloat(r.amount) || 0;
        });
      setTotalStakedHuman(formatStakeAmount(stakedSum));
    } catch (e) {
      console.log('ApiStake loadState', e);
    } finally {
      setInitialLoading(false);
    }
  }, [pool, connected?.walletIndex, symbol]);

  useFocusEffect(
    useCallback(() => {
      loadState();
    }, [loadState]),
  );

  if (!pool) {
    return (
      <View style={[s.container, {backgroundColor: theme.background}]}>
        <AppMainHeader name={t('staking.title')} leftImage="backMain" />
        <View style={s.emptyWrap}>
          <Text style={s.emptyText}>{t('tokenStaking.tokenNotFound')}</Text>
        </View>
      </View>
    );
  }

  if (!pool?.contractAddress) {
    return (
      <View style={[s.container, {backgroundColor: theme.background}]}>
        <AppMainHeader
          name={t('tokenStaking.stakeTitle', {symbol})}
          leftImage="backMain"
        />
        <View style={s.emptyWrap}>
          <Text style={s.emptyText}>{t('tokenStaking.api.stakeUnavailable')}</Text>
        </View>
      </View>
    );
  }

  if (!connected) {
    return (
      <View style={[s.container, {backgroundColor: theme.background}]}>
        <AppMainHeader
          name={t('tokenStaking.stakeTitle', {symbol})}
          leftImage="backMain"
        />
        <View style={s.emptyWrap}>
          <Text style={s.emptyText}>{t('tokenStaking.connectRequired')}</Text>
        </View>
      </View>
    );
  }

  const onStake = async () => {
    const num = parseFloat(amount);
    if (!Number.isFinite(num) || num < (pool.minStakeAmount || 1)) {
      Toast.show(
        t('tokenStaking.minStake', {min: pool.minStakeAmount || 1, symbol}),
      );
      return;
    }

    const tokenRow = findWalletTokenForPool(
      walletListRef.current,
      connected.walletIndex,
      pool,
    );
    if (!tokenRow) {
      Toast.show(t('tokenStaking.api.tokenMissing'));
      return;
    }

    setLoading(true);
    try {
      const res = await executeApiStake({
        pool,
        plan: selectedPlan,
        amount,
        selectedDuration:
          selectedPlan?.durationYears === 0 ? bundleDuration : null,
        walletList: walletListRef.current,
        walletIndex: connected.walletIndex,
        adminWallet:
          adminWalletRef.current ||
          (await fetchStakingAdminWalletForTokenType(pool))?.data,
      });
      if (res.status) {
        setAmount('');
        setStakeSuccess({
          amount,
          plan: selectedPlan,
          hash: res.hash,
        });
        loadState();
      } else if (res.partial && res.hash) {
        Toast.show(
          res.msg ||
            t('tokenStaking.api.partialSuccess', {hash: res.hash.slice(0, 10)}),
        );
      } else {
        Toast.show(res.msg || t('tokenStaking.txFailed'));
      }
    } catch (e) {
      Toast.show(e?.message || t('tokenStaking.txFailed'));
    } finally {
      setLoading(false);
    }
  };

  const progressPct =
    Math.min((parseFloat(totalStakedHuman) || 0) / 10, 1) * 100;
  const totalAfterStake =
    (parseFloat(totalStakedHuman) || 0) + (parseFloat(amount) || 0);
  return (
    <View style={[s.container, {backgroundColor: theme.background}]}>
      <AppMainHeader
        name={t('tokenStaking.stakeTitle', {symbol})}
        leftImage="backMain"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scrollContent}>
        <View style={s.detailCard}>
          <View style={[s.poolHeader, {flexDirection: rowDirection}]}>
            <View
              style={[
                {flexDirection: rowDirection, alignItems: 'center'},
                local.headerTitleWrap,
              ]}>
              <View style={s.tokenIconWrap}>
                <Icon
                  type={AppIcons.Feather}
                  name="activity"
                  size={16}
                  color={accent}
                />
              </View>
              <View style={{flex: 1, minWidth: 0}}>
                <Text style={[s.detailTitle, {textAlign}]} numberOfLines={1}>
                  {pool.name}
                </Text>
                <Text style={[s.detailSubtitle, {textAlign}]} numberOfLines={1}>
                  {networkLabel}
                </Text>
              </View>
            </View>
            <View style={s.aprBadge}>
              <View style={s.aprDot} />
              <Text style={s.aprText}>
                {t('stakingDetail.apr', {apy: apyDisplay})}
              </Text>
            </View>
          </View>

          {initialLoading ? (
            <ActivityIndicator
              color={STAKING_COLORS.primary}
              style={{marginTop: 12}}
            />
          ) : null}

          <View style={[local.statRow, {flexDirection: rowDirection}]}>
            <Text style={[local.statLabel, {textAlign}]}>
              {t('stakingDetail.stakedAmount')}
            </Text>
            <Text
              style={local.statValue}
              numberOfLines={1}
              ellipsizeMode="tail">
              {formatStakeAmountWithSymbol(totalStakedHuman, symbol)}
            </Text>
          </View>

          <View style={s.progressTrack}>
            <View style={[s.progressFill, {width: `${progressPct}%`}]} />
          </View>

          <View style={local.balanceCard}>
            <Text style={[local.statLabel, {textAlign}]}>
              {t('tokenStaking.availableBalance')}
            </Text>
            <Text
              style={[local.balanceMain, {textAlign}]}
              numberOfLines={1}
              ellipsizeMode="tail">
              {formatStakeAmountWithSymbol(balanceHuman, symbol)}
            </Text>
            <Text style={[local.balanceSub, {textAlign}]}>
              {t('stakingDetail.minStakeShort')}: {pool.minStakeAmount || 1}{' '}
              {symbol}
            </Text>
          </View>

          <View style={{marginTop: 16}}>
            <View style={[s.inputPill, {flexDirection: rowDirection}]}>
              <View style={s.inputIcon}>
                <Icon
                  type={AppIcons.Feather}
                  name="edit-3"
                  size={14}
                  color="#64748B"
                />
              </View>
              <TextInput
                placeholder={t('stakingDetail.amountPlaceholder', {
                  symbol,
                  min: pool.minStakeAmount || 1,
                })}
                placeholderTextColor="#94A3B8"
                keyboardType="decimal-pad"
                value={amount}
                onChangeText={onAmountChange}
                style={[s.inputField, {textAlign}]}
              />
            </View>

            <View style={local.planRowWrap}>
              <TouchableOpacity
                activeOpacity={0.85}
                style={[s.dropdownPill, {flexDirection: rowDirection}]}
                onPress={() => setPlanModalOpen(true)}>
                <View style={s.inputIcon}>
                  <Icon
                    type={AppIcons.Feather}
                    name="clock"
                    size={14}
                    color="#64748B"
                  />
                </View>
                <Text
                  style={[s.dropdownText, {textAlign}]}
                  numberOfLines={1}>
                  {selectedPlan
                    ? `${lockupDisplay} · ${apyLabelDisplay}`
                    : t('tokenStaking.planLabel')}
                </Text>
                <Icon
                  type={AppIcons.Feather}
                  name="chevron-down"
                  size={16}
                  color="#64748B"
                />
              </TouchableOpacity>
            </View>

            {selectedPlan?.durationYears === 0 ? (
              <View style={{marginTop: 10}}>
                <Text style={[local.statLabel, {textAlign}]}>
                  {t('staking.lockup')}
                </Text>
                <View style={{flexDirection: rowDirection, marginTop: 8}}>
                  {[5, 7, 10].map(y => {
                    const active = bundleDuration === y;
                    return (
                      <TouchableOpacity
                        key={`dur-${y}`}
                        activeOpacity={0.85}
                        onPress={() => setBundleDuration(y)}
                        style={[
                          s.planChip,
                          {
                            flex: 1,
                            marginEnd: y === 10 ? 0 : 8,
                            backgroundColor: active ? '#F0F7FF' : '#F8FAFC',
                            borderColor: active
                              ? STAKING_COLORS.primary
                              : STAKING_COLORS.border,
                          },
                        ]}>
                        <Text
                          style={[
                            s.planChipLockup,
                            {textAlign, color: active ? '#0F4CA6' : '#0F172A'},
                          ]}>
                          {t('tokenStaking.api.yearsLock', {count: y})}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ) : null}

            <View style={local.summaryBox}>
              <View
                style={[local.statRow, {marginTop: 0, flexDirection: rowDirection}]}>
                <Text style={[local.statLabel, {textAlign}]}>
                  {t('stakingDetail.summaryTotalStake')}
                </Text>
                <Text
                  style={local.statValue}
                  numberOfLines={1}
                  ellipsizeMode="tail">
                  {formatStakeAmountWithSymbol(totalAfterStake, symbol)}
                </Text>
              </View>
              <View style={[local.statRow, {flexDirection: rowDirection}]}>
                <Text style={[local.statLabel, {textAlign}]}>
                  {t('stakingDetail.stakedAmount')}
                </Text>
                <Text
                  style={local.statValue}
                  numberOfLines={1}
                  ellipsizeMode="middle">
                  {formatStakeAmountWithSymbol(amount || 0, symbol)}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.9}
              disabled={loading}
              style={[
                s.submitBtn,
                {flexDirection: rowDirection},
                loading && {opacity: 0.6},
              ]}
              onPress={onStake}>
              <Icon
                type={AppIcons.Feather}
                name="plus"
                size={16}
                color="#FFFFFF"
              />
              <Text style={s.submitBtnText}>
                {loading
                  ? t('tokenStaking.processing')
                  : t('stakingDetail.submitStake', {symbol})}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={s.metricsGrid}>
            <View style={s.metricCard}>
              <View style={{flexDirection: rowDirection, alignItems: 'center'}}>
                <Icon
                  type={AppIcons.Feather}
                  name="clock"
                  size={13}
                  color={accent}
                />
                <Text style={s.metricLabel}>{t('stakingDetail.lockPeriod')}</Text>
              </View>
              <Text style={s.metricValue} numberOfLines={1}>
                {lockupDisplay}
              </Text>
            </View>
            <View style={s.metricCard}>
              <View style={{flexDirection: rowDirection, alignItems: 'center'}}>
                <Icon
                  type={AppIcons.Feather}
                  name="trending-up"
                  size={13}
                  color={accent}
                />
                <Text style={s.metricLabel}>{t('staking.apyLabel')}</Text>
              </View>
              <Text style={s.metricValue}>{apyLabelDisplay}</Text>
            </View>
            <View style={s.metricCard}>
              <View style={{flexDirection: rowDirection, alignItems: 'center'}}>
                <Icon
                  type={AppIcons.Feather}
                  name="layers"
                  size={13}
                  color={accent}
                />
                <Text style={s.metricLabel}>{t('staking.network')}</Text>
              </View>
              <Text style={s.metricValue}>{networkLabel}</Text>
            </View>
            <View style={s.metricCard}>
              <View style={{flexDirection: rowDirection, alignItems: 'center'}}>
                <Icon
                  type={AppIcons.Feather}
                  name="check-circle"
                  size={13}
                  color={accent}
                />
                <Text style={s.metricLabel}>{t('tokenStaking.poolStatus')}</Text>
              </View>
              <Text style={s.metricValue}>{t('tokenStaking.ready')}</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[s.secondaryOutlineBtn, {marginTop: 14}]}
          onPress={() =>
            navigation.navigate('ApiStakePositions', {
              symbol: pool.symbol,
              poolId: pool.id,
            })
          }>
          <Text style={s.secondaryOutlineBtnText}>
            {t('tokenStaking.viewPositions')}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <StakePlanModal
        visible={planModalOpen}
        plans={pool.plans}
        selectedPlanType={planType}
        onSelect={setPlanType}
        onClose={() => setPlanModalOpen(false)}
      />

      <StakeSuccessModal
        visible={stakeSuccess != null}
        onClose={() => setStakeSuccess(null)}
        onViewPositions={() => {
          setStakeSuccess(null);
          navigation.navigate('ApiStakePositions', {
            symbol: pool.symbol,
            poolId: pool.id,
          });
        }}
        tokenConfig={{
          symbol: pool.symbol,
          name: pool.name,
          networkLabel,
          explorerTxUrl: '',
        }}
        stakeInfo={stakeSuccess}
      />
    </View>
  );
};

export default ApiStakeScreen;
