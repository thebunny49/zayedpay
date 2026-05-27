import React, {useCallback, useContext, useMemo, useRef, useState} from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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
  STAKE_DISPLAY_DECIMALS,
} from '../helpers/formatStakeAmount';
import StakePlanModal from '../components/StakePlanModal';
import StakeApproveModal from '../components/StakeApproveModal';
import StakeSuccessModal from '../components/StakeSuccessModal';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {stakingStyles as s, STAKING_COLORS} from '../theme/stakingTheme';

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

const TokenStakeScreen = ({route, navigation}) => {
  const tokenId = route?.params?.tokenId;
  const tokenConfig = useMemo(() => getTokenConfig(tokenId), [tokenId]);
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {connected} = useStakingConnection();
  const {rowDirection, textAlign, isRtl} = useDirection();

  const walletList = useSelector(state => state.walletReducer.walletList) || [];
  const walletListRef = useRef(walletList);
  walletListRef.current = walletList;

  const connectedWalletIndex = connected?.walletIndex;

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [amount, setAmount] = useState('');
  const [planType, setPlanType] = useState(tokenConfig?.defaultPlanType ?? 1);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [stakeSuccess, setStakeSuccess] = useState(null);
  const [balanceHuman, setBalanceHuman] = useState('0');
  const [allowanceWei, setAllowanceWei] = useState(0n);
  const [totalStakedHuman, setTotalStakedHuman] = useState('0');

  const symbol = tokenConfig?.symbol || 'SRN';

  const selectedPlan = useMemo(
    () => tokenConfig?.plans?.find(p => p.planType === planType),
    [tokenConfig, planType],
  );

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

  const needsApprove = useMemo(() => {
    if (!tokenConfig) {
      return true;
    }
    try {
      const cap = ethers.parseUnits(
        tokenConfig.approveCapHuman || '1000000',
        tokenConfig.decimals,
      );
      return allowanceWei < cap;
    } catch {
      return true;
    }
  }, [allowanceWei, tokenConfig]);

  const loadState = useCallback(async () => {
    if (!tokenConfig || connectedWalletIndex == null) {
      return;
    }
    const creds = getStakingCredentials(
      walletListRef.current,
      connectedWalletIndex,
    );
    if (!creds.ok) {
      return;
    }
    try {
      const service = getStakeService(tokenId, {
        privKey: creds.privKey,
        userAddress: creds.address,
      });
      const res = await service.fetchAccountState();
      if (res.status) {
        setBalanceHuman(formatStakeAmount(res.balanceHuman));
        setAllowanceWei(res.allowanceWei);
        let sum = 0;
        (res.positions || []).forEach(p => {
          if (!p.withdrawn) {
            try {
              sum += parseFloat(
                formatStakeUnits(p.stakedAmount, tokenConfig.decimals),
              );
            } catch {
              /* skip */
            }
          }
        });
        setTotalStakedHuman(formatStakeAmount(sum));
      }
    } catch (e) {
      console.log('TokenStake loadState', e);
    } finally {
      setInitialLoading(false);
    }
  }, [tokenConfig, connectedWalletIndex, tokenId]);

  useFocusEffect(
    useCallback(() => {
      loadState();
    }, [loadState]),
  );

  if (!tokenConfig) {
    return (
      <SafeAreaView style={[s.container, {backgroundColor: theme.background}]}>
        <AppMainHeader name={t('staking.title')} leftImage="backMain" />
        <View style={s.emptyWrap}>
          <Text style={s.emptyText}>{t('tokenStaking.tokenNotFound')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!connected) {
    return (
      <SafeAreaView style={[s.container, {backgroundColor: theme.background}]}>
        <AppMainHeader
          name={t('tokenStaking.stakeTitle', {symbol})}
          leftImage="backMain"
        />
        <View style={s.emptyWrap}>
          <Text style={s.emptyText}>{t('tokenStaking.connectRequired')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const apyDisplay = selectedPlan?.apyLabel?.replace('%', '') || '7.5';
  const progressPct = Math.min((parseFloat(totalStakedHuman) || 0) / 10, 1) * 100;

  const runTx = async fn => {
    const creds = getStakingCredentials(walletList, connected.walletIndex);
    if (!creds.ok) {
      Toast.show(t('tokenStaking.connect.selectFirst'));
      return {status: false};
    }
    setLoading(true);
    try {
      const service = getStakeService(tokenId, {
        privKey: creds.privKey,
        userAddress: creds.address,
      });
      const res = await fn(service);
      if (res.status) {
        Toast.show(res.msg || t('tokenStaking.txSuccess'));
        await loadState();
      } else {
        Toast.show(res.msg || t('tokenStaking.txFailed'));
      }
      return res;
    } catch (e) {
      Toast.show(e?.message || t('tokenStaking.txFailed'));
      return {status: false};
    } finally {
      setLoading(false);
    }
  };

  const onApprovePress = () => setApproveModalOpen(true);

  const confirmApprove = async () => {
    const res = await runTx(svc =>
      svc.approveMax(tokenConfig.approveCapHuman),
    );
    if (res?.status) {
      setApproveModalOpen(false);
    }
  };

  const onStake = async () => {
    const num = parseFloat(amount);
    if (!Number.isFinite(num) || num < tokenConfig.minStakeAmount) {
      Toast.show(
        t('tokenStaking.minStake', {min: tokenConfig.minStakeAmount, symbol}),
      );
      return;
    }

    const creds = getStakingCredentials(walletList, connected.walletIndex);
    if (!creds.ok) {
      Toast.show(t('tokenStaking.connect.selectFirst'));
      return;
    }

    setLoading(true);
    try {
      const service = getStakeService(tokenId, {
        privKey: creds.privKey,
        userAddress: creds.address,
      });
      const res = await service.stake(amount, planType);
      if (res.status) {
        setAmount('');
        setStakeSuccess({
          amount,
          plan: selectedPlan,
          hash: res.hash,
        });
        loadState();
      } else {
        Toast.show(res.msg || t('tokenStaking.txFailed'));
      }
    } catch (e) {
      Toast.show(e?.message || t('tokenStaking.txFailed'));
    } finally {
      setLoading(false);
    }
  };

  const closeStakeSuccess = () => setStakeSuccess(null);

  const viewPositionsFromSuccess = () => {
    setStakeSuccess(null);
    navigation.navigate('TokenStakePositions', {tokenId});
  };

  return (
    <SafeAreaView style={[s.container, {backgroundColor: theme.background}]}>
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
                  color="#2563EB"
                />
              </View>
              <View style={{flex: 1, minWidth: 0}}>
                <Text style={[s.detailTitle, {textAlign}]} numberOfLines={1}>
                  {tokenConfig.name}
                </Text>
                <Text style={[s.detailSubtitle, {textAlign}]} numberOfLines={1}>
                  {tokenConfig.networkLabel || 'BSC'}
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
              {t('stakingDetail.minStakeShort')}: {tokenConfig.minStakeAmount}{' '}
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
                  min: tokenConfig.minStakeAmount,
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
                    ? `${selectedPlan.months} ${t('tokenStaking.months')} · ${selectedPlan.apyLabel}`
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

            <View style={local.summaryBox}>
              <View style={[local.statRow, {marginTop: 0, flexDirection: rowDirection}]}>
                <Text style={[local.statLabel, {textAlign}]}>
                  {t('stakingDetail.summaryTotalStake')}
                </Text>
                <Text
                  style={local.statValue}
                  numberOfLines={1}
                  ellipsizeMode="tail">
                  {formatStakeAmountWithSymbol(
                    (parseFloat(totalStakedHuman) || 0) +
                      (parseFloat(amount) || 0),
                    symbol,
                  )}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.9}
              disabled={loading}
              style={[
                s.submitBtn,
                {flexDirection: rowDirection},
                needsApprove && s.submitBtnApprove,
                loading && {opacity: 0.6},
              ]}
              onPress={needsApprove ? onApprovePress : onStake}>
              <Icon
                type={AppIcons.Feather}
                name={needsApprove ? 'unlock' : 'plus'}
                size={16}
                color="#FFFFFF"
              />
              <Text style={s.submitBtnText}>
                {loading
                  ? t('tokenStaking.processing')
                  : needsApprove
                  ? t('tokenStaking.approve')
                  : t('stakingDetail.submitStake', {symbol})}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={s.metricsGrid}>
            <View style={s.metricCard}>
              <View style={{flexDirection: rowDirection, alignItems: 'center'}}>
                <Icon type={AppIcons.Feather} name="clock" size={13} color="#2563EB" />
                <Text style={s.metricLabel}>{t('stakingDetail.lockPeriod')}</Text>
              </View>
              <Text style={s.metricValue} numberOfLines={1}>
                {selectedPlan
                  ? `${selectedPlan.months} ${t('tokenStaking.months')}`
                  : '—'}
              </Text>
            </View>
            <View style={s.metricCard}>
              <View style={{flexDirection: rowDirection, alignItems: 'center'}}>
                <Icon
                  type={AppIcons.Feather}
                  name="trending-up"
                  size={13}
                  color="#2563EB"
                />
                <Text style={s.metricLabel}>{t('staking.apyLabel')}</Text>
              </View>
              <Text style={s.metricValue}>{selectedPlan?.apyLabel || '—'}</Text>
            </View>
            <View style={s.metricCard}>
              <View style={{flexDirection: rowDirection, alignItems: 'center'}}>
                <Icon type={AppIcons.Feather} name="layers" size={13} color="#2563EB" />
                <Text style={s.metricLabel}>{t('staking.network')}</Text>
              </View>
              <Text style={s.metricValue}>{tokenConfig.networkLabel}</Text>
            </View>
            <View style={s.metricCard}>
              <View style={{flexDirection: rowDirection, alignItems: 'center'}}>
                <Icon
                  type={AppIcons.Feather}
                  name="check-circle"
                  size={13}
                  color="#2563EB"
                />
                <Text style={s.metricLabel}>{t('tokenStaking.allowance')}</Text>
              </View>
              <Text style={s.metricValue} numberOfLines={1}>
                {needsApprove
                  ? t('tokenStaking.needsApprove')
                  : t('tokenStaking.ready')}
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[s.secondaryOutlineBtn, {marginTop: 14}]}
          onPress={() => navigation.navigate('TokenStakePositions', {tokenId})}>
          <Text style={s.secondaryOutlineBtnText}>
            {t('tokenStaking.viewPositions')}
          </Text>
        </TouchableOpacity>

        {/* <TouchableOpacity
          style={{marginTop: 12, paddingVertical: 10}}
          onPress={() => navigation.goBack()}>
          <Text
            style={{
              textAlign: 'center',
              fontFamily: Fonts.semiBold,
              color: STAKING_COLORS.primary,
              fontSize: 14,
            }}>
            {t('stakingDetail.backToPools')}
          </Text>
        </TouchableOpacity> */}
      </ScrollView>

      <StakePlanModal
        visible={planModalOpen}
        plans={tokenConfig.plans}
        selectedPlanType={planType}
        onSelect={setPlanType}
        onClose={() => setPlanModalOpen(false)}
      />

      <StakeApproveModal
        visible={approveModalOpen}
        onClose={() => !loading && setApproveModalOpen(false)}
        onConfirm={confirmApprove}
        loading={loading}
        tokenConfig={tokenConfig}
        walletAddress={connected?.address}
        balanceHuman={balanceHuman}
      />

      <StakeSuccessModal
        visible={stakeSuccess != null}
        onClose={closeStakeSuccess}
        onViewPositions={viewPositionsFromSuccess}
        tokenConfig={tokenConfig}
        stakeInfo={stakeSuccess}
      />
    </SafeAreaView>
  );
};

export default TokenStakeScreen;
