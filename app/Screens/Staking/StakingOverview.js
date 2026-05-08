import React, {useContext, useMemo, useState} from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {ScrollView} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import AppMainHeader from '../../Global/Components/AppMainHeader';
import themeContext from '../../Global/Theme/themeContext';
import {Fonts} from '../../assets/Fonts/Fonts';
import Icon, {AppIcons} from '../../Global/Components/AppIcons';

const DEFAULT_POOL = {
  symbol: 'ETH',
  name: 'Ethereum Network',
  apy: 12.5,
  minStake: '0.1 ETH',
  lockup: '30 Days',
};

const LOCKUP_OPTIONS = [
  {id: '12', label: '12 Months', months: 12, apy: 4.5},
  {id: '24', label: '24 Months', months: 24, apy: 6.5},
  {id: '48', label: '48 Months', months: 48, apy: 8.5},
  {id: '84', label: '84 Months', months: 84, apy: 10.5},
];

const TABS = [
  {id: 'stake', label: 'Stake'},
  {id: 'unstake', label: 'Unstake'},
];

const parseMinStake = (value, fallback = 0.1) => {
  if (typeof value !== 'string') {
    return fallback;
  }
  const numericPart = value.split(' ')[0];
  const parsed = Number(numericPart);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const StakingOverview = () => {
  const theme = useContext(themeContext);
  const navigation = useNavigation();
  const route = useRoute();
  const pool = route?.params?.pool || DEFAULT_POOL;

  const minStakeNumeric = useMemo(
    () => parseMinStake(pool?.minStake, parseMinStake(DEFAULT_POOL.minStake)),
    [pool?.minStake],
  );
  const walletBalance = 0;

  const [stakedAmount, setStakedAmount] = useState(1.5);
  const [pendingRewards, setPendingRewards] = useState(0.120353);
  const [activeTab, setActiveTab] = useState('stake');
  const [inputAmount, setInputAmount] = useState('');
  const [selectedLockup, setSelectedLockup] = useState(LOCKUP_OPTIONS[3]);
  const [lockupOpen, setLockupOpen] = useState(false);

  const progress = useMemo(() => {
    const maxDisplayStake = 2;
    return Math.min(stakedAmount / maxDisplayStake, 1);
  }, [stakedAmount]);

  const networkName = pool?.name || DEFAULT_POOL.name;
  const apy = pool?.apy ?? DEFAULT_POOL.apy;
  const lockPeriod = pool?.lockup || DEFAULT_POOL.lockup;
  const minStakeValue = pool?.minStake || DEFAULT_POOL.minStake;

  const recentRewards = [
    {amount: '+0.02', time: 'Yesterday', active: true},
    {amount: '+0.015', time: '2 days ago'},
    {amount: '+0.01', time: '3 days ago'},
  ];

  const parsedAmount = Number(inputAmount);
  const safeAmount = Number.isFinite(parsedAmount) ? parsedAmount : 0;

  const projectedTotal =
    activeTab === 'stake'
      ? stakedAmount + safeAmount
      : Math.max(0, stakedAmount - safeAmount);

  const handleSubmit = () => {
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Invalid amount', 'Please enter a valid amount.');
      return;
    }

    if (activeTab === 'stake') {
      if (parsedAmount < minStakeNumeric) {
        Alert.alert(
          'Below minimum',
          `Minimum stake is ${minStakeValue}.`,
        );
        return;
      }
      setStakedAmount(prev => Number((prev + parsedAmount).toFixed(6)));
      setPendingRewards(prev =>
        Number((prev + parsedAmount * 0.001).toFixed(6)),
      );
      setInputAmount('');
      Alert.alert(
        'Stake successful',
        `Added ${parsedAmount} ${pool.symbol} for ${selectedLockup.label}.`,
      );
      return;
    }

    if (parsedAmount > stakedAmount) {
      Alert.alert(
        'Insufficient stake',
        `You only have ${stakedAmount} ${pool.symbol} staked.`,
      );
      return;
    }
    setStakedAmount(prev => Math.max(0, Number((prev - parsedAmount).toFixed(6))));
    setInputAmount('');
    Alert.alert(
      'Unstake successful',
      `Removed ${parsedAmount} ${pool.symbol} from your stake.`,
    );
  };

  const summaryLeftLabel = activeTab === 'stake' ? 'Total Stake' : 'Staked';
  const summaryLeftValue =
    activeTab === 'stake'
      ? `${projectedTotal.toFixed(4)} ${pool.symbol}`
      : `${stakedAmount.toFixed(4)} ${pool.symbol}`;
  const summaryRightLabel =
    activeTab === 'stake' ? 'Balance' : 'After Unstake';
  const summaryRightValue =
    activeTab === 'stake'
      ? `${walletBalance.toFixed(2)} ${pool.symbol}`
      : `${projectedTotal.toFixed(4)} ${pool.symbol}`;

  return (
    <SafeAreaView style={[styles.container, {backgroundColor: theme.background}]}>
      <AppMainHeader name={'Staking'} leftImage={'backMain'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <View style={styles.topRow}>
            <View style={styles.titleWrap}>
              <View style={styles.tokenIconWrap}>
                <Icon
                  type={AppIcons.Feather}
                  name={'activity'}
                  size={16}
                  color={'#2563EB'}
                />
              </View>
              <View>
                <Text style={styles.title}>{pool.symbol} Staking</Text>
                <Text style={styles.subtitle}>{networkName}</Text>
              </View>
            </View>
            <View style={styles.aprBadge}>
              <View style={styles.dot} />
              <Text style={styles.aprText}>{apy}% APR</Text>
            </View>
          </View>

          <View style={styles.amountRow}>
            <Text style={styles.label}>Staked Amount</Text>
            <Text style={styles.amountValue}>
              {stakedAmount.toFixed(1)} {pool.symbol}
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, {width: `${progress * 100}%`}]} />
          </View>

          <View style={styles.rewardsCard}>
            <View style={styles.rewardCol}>
              <Text style={styles.rewardLabel}>Pending Rewards</Text>
              <Text style={styles.rewardValue}>{pendingRewards.toFixed(6)}</Text>
            </View>
            <View style={styles.rewardColRight}>
              <Text style={styles.rewardLabel}>Est. Daily</Text>
              <Text style={styles.dailyReward}>~0.004 {pool.symbol}</Text>
            </View>
          </View>

          <View style={styles.tabBarRow}>
            {TABS.map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  activeOpacity={0.9}
                  style={[styles.tabBtn, isActive && styles.tabBtnActive]}
                  onPress={() => {
                    setActiveTab(tab.id);
                    setInputAmount('');
                  }}>
                  <Text
                    style={[
                      styles.tabBtnText,
                      isActive && styles.tabBtnTextActive,
                    ]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.formWrap}>
            <View style={styles.inputPill}>
              <View style={styles.inputIcon}>
                <Icon
                  type={AppIcons.Feather}
                  name={'dollar-sign'}
                  size={14}
                  color={'#64748B'}
                />
              </View>
              <TextInput
                placeholder={`${pool.symbol} Amount (Min ${minStakeNumeric})`}
                placeholderTextColor={'#94A3B8'}
                keyboardType="decimal-pad"
                value={inputAmount}
                onChangeText={setInputAmount}
                style={styles.inputField}
              />
            </View>

            <View style={styles.dropdownRow}>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.dropdownPill}
                onPress={() => setLockupOpen(true)}>
                <View style={styles.inputIcon}>
                  <Icon
                    type={AppIcons.Feather}
                    name={'clock'}
                    size={14}
                    color={'#64748B'}
                  />
                </View>
                <Text style={styles.dropdownText}>
                  {selectedLockup.label} ({selectedLockup.apy}%)
                </Text>
                <Icon
                  type={AppIcons.Feather}
                  name={lockupOpen ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color={'#64748B'}
                />
              </TouchableOpacity>
              <Text style={styles.apyValueText}>APY {selectedLockup.apy}%</Text>
            </View>

            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>{summaryLeftLabel}</Text>
                <Text style={styles.summaryValue}>{summaryLeftValue}</Text>
              </View>
              <View style={styles.summaryItemRight}>
                <Text style={styles.summaryLabel}>{summaryRightLabel}</Text>
                <Text style={styles.summaryValue}>{summaryRightValue}</Text>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.9}
              style={[
                styles.submitBtn,
                activeTab === 'unstake' && styles.submitBtnUnstake,
              ]}
              onPress={handleSubmit}>
              <Icon
                type={AppIcons.Feather}
                name={activeTab === 'stake' ? 'plus' : 'minus'}
                size={16}
                color={'#FFFFFF'}
              />
              <Text style={styles.submitBtnText}>
                {activeTab === 'stake' ? 'Stake' : 'Unstake'} {pool.symbol}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <View style={styles.metricHeader}>
                <Icon
                  type={AppIcons.Feather}
                  name={'clock'}
                  size={13}
                  color={'#2563EB'}
                />
                <Text style={styles.metricLabel}>Lock Period</Text>
              </View>
              <Text style={styles.metricValue}>{lockPeriod}</Text>
            </View>

            <View style={styles.metricCard}>
              <View style={styles.metricHeader}>
                <Icon
                  type={AppIcons.Feather}
                  name={'activity'}
                  size={13}
                  color={'#2563EB'}
                />
                <Text style={styles.metricLabel}>Next Reward</Text>
              </View>
              <Text style={styles.metricValueWarning}>2h 15m</Text>
            </View>

            <View style={styles.metricCard}>
              <View style={styles.metricHeader}>
                <Icon
                  type={AppIcons.Feather}
                  name={'trending-up'}
                  size={13}
                  color={'#2563EB'}
                />
                <Text style={styles.metricLabel}>Min. Stake</Text>
              </View>
              <Text style={styles.metricValue}>{minStakeValue}</Text>
            </View>

            <View style={styles.metricCard}>
              <View style={styles.metricHeader}>
                <Icon
                  type={AppIcons.Feather}
                  name={'dollar-sign'}
                  size={13}
                  color={'#2563EB'}
                />
                <Text style={styles.metricLabel}>Est. Gas Fee</Text>
              </View>
              <Text style={styles.metricValue}>~$3.20</Text>
            </View>
          </View>
        </View>

        <View style={styles.recentRewardsCard}>
          <View style={styles.recentRewardsHeader}>
            <View style={styles.recentRewardsIcon}>
              <Icon
                type={AppIcons.Feather}
                name={'award'}
                size={14}
                color={'#1D4ED8'}
              />
            </View>
            <Text style={styles.recentRewardsTitle}>Recent Rewards</Text>
          </View>

          <View style={styles.timelineWrap}>
            {recentRewards.map((reward, index) => {
              const isLast = index === recentRewards.length - 1;
              return (
                <View
                  key={`${reward.amount}-${reward.time}`}
                  style={[
                    styles.timelineItem,
                    !isLast && styles.timelineItemSpacing,
                  ]}>
                  <View style={styles.timelineMarkerWrap}>
                    {!isLast && <View style={styles.timelineLine} />}
                    <View
                      style={[
                        styles.timelineDot,
                        reward.active && styles.timelineDotActive,
                      ]}
                    />
                  </View>
                  <View style={styles.rewardTextWrap}>
                    <Text
                      style={[
                        styles.rewardAmountText,
                        reward.active && styles.rewardAmountTextActive,
                      ]}>
                      {reward.amount} {pool.symbol}
                    </Text>
                    <Text style={styles.rewardTypeText}>Staking Reward</Text>
                  </View>
                  <Text style={styles.rewardTimeText}>{reward.time}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <TouchableOpacity
          style={styles.backBtn}
          activeOpacity={0.9}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Back to pools</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={lockupOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLockupOpen(false)}>
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setLockupOpen(false)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <Text style={styles.modalTitle}>Choose lock period</Text>
            {LOCKUP_OPTIONS.map(option => {
              const isActive = option.id === selectedLockup.id;
              return (
                <TouchableOpacity
                  key={option.id}
                  activeOpacity={0.85}
                  style={[
                    styles.modalRow,
                    isActive && styles.modalRowActive,
                  ]}
                  onPress={() => {
                    setSelectedLockup(option);
                    setLockupOpen(false);
                  }}>
                  <View style={styles.modalRowLeft}>
                    <View style={styles.modalIcon}>
                      <Icon
                        type={AppIcons.Feather}
                        name={'clock'}
                        size={14}
                        color={'#1D4ED8'}
                      />
                    </View>
                    <View>
                      <Text style={styles.modalRowTitle}>{option.label}</Text>
                      <Text style={styles.modalRowSub}>
                        APY {option.apy}%
                      </Text>
                    </View>
                  </View>
                  {isActive && (
                    <Icon
                      type={AppIcons.Feather}
                      name={'check'}
                      size={16}
                      color={'#0459BA'}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
};

export default StakingOverview;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 12,
    paddingBottom: 28,
  },
  card: {
    marginTop: 12,
    borderRadius: 18,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E6ECF3',
    padding: 14,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tokenIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ECF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  title: {
    fontFamily: Fonts.Bold,
    fontSize: 18,
    color: '#0F172A',
  },
  subtitle: {
    fontFamily: Fonts.Medium,
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  aprBadge: {
    height: 32,
    borderRadius: 16,
    paddingHorizontal: 12,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    flexDirection: 'row',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#22C55E',
    marginRight: 7,
  },
  aprText: {
    fontFamily: Fonts.Bold,
    fontSize: 13,
    color: '#16A34A',
  },
  amountRow: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontFamily: Fonts.Medium,
    fontSize: 13,
    color: '#6B7280',
  },
  amountValue: {
    fontFamily: Fonts.Bold,
    fontSize: 20,
    color: '#0F4CA6',
  },
  progressTrack: {
    marginTop: 10,
    width: '100%',
    height: 6,
    borderRadius: 999,
    backgroundColor: '#DDEFFE',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#2893EC',
  },
  rewardsCard: {
    marginTop: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F1F5F9',
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rewardCol: {
    flex: 1,
  },
  rewardColRight: {
    alignItems: 'flex-end',
    flex: 1,
  },
  rewardLabel: {
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: '#64748B',
  },
  rewardValue: {
    marginTop: 4,
    fontFamily: Fonts.Bold,
    color: '#10B981',
    fontSize: 18,
  },
  dailyReward: {
    marginTop: 4,
    fontFamily: Fonts.Bold,
    color: '#059669',
    fontSize: 15,
  },
  tabBarRow: {
    marginTop: 18,
    flexDirection: 'row',
    backgroundColor: '#EEF2F7',
    borderRadius: 12,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    height: 36,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  tabBtnText: {
    fontFamily: Fonts.Medium,
    fontSize: 13,
    color: '#64748B',
  },
  tabBtnTextActive: {
    color: '#0F172A',
    fontFamily: Fonts.Bold,
  },
  formWrap: {
    marginTop: 14,
  },
  inputPill: {
    height: 48,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  inputField: {
    flex: 1,
    paddingVertical: 0,
    paddingRight: 12,
    fontFamily: Fonts.Medium,
    fontSize: 14,
    color: '#0F172A',
  },
  dropdownRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownPill: {
    flex: 1,
    height: 48,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 6,
    paddingRight: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdownText: {
    flex: 1,
    fontFamily: Fonts.Medium,
    fontSize: 14,
    color: '#0F172A',
  },
  apyValueText: {
    marginLeft: 12,
    fontFamily: Fonts.Bold,
    fontSize: 13,
    color: '#0F172A',
  },
  summaryRow: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
  },
  summaryItemRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  summaryLabel: {
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: '#64748B',
  },
  summaryValue: {
    marginTop: 3,
    fontFamily: Fonts.Bold,
    fontSize: 14,
    color: '#0F172A',
  },
  submitBtn: {
    marginTop: 16,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#0F172A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnUnstake: {
    backgroundColor: '#475569',
  },
  submitBtnText: {
    marginLeft: 8,
    fontFamily: Fonts.Bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  metricsGrid: {
    marginTop: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
    width: '48.5%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#AED4FF',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 10,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricLabel: {
    marginLeft: 6,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: '#64748B',
  },
  metricValue: {
    marginTop: 9,
    fontFamily: Fonts.Bold,
    color: '#0F172A',
    fontSize: 16,
  },
  metricValueWarning: {
    marginTop: 9,
    fontFamily: Fonts.Bold,
    color: '#F59E0B',
    fontSize: 16,
  },
  recentRewardsCard: {
    marginTop: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 18,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  recentRewardsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  recentRewardsIcon: {
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  recentRewardsTitle: {
    fontFamily: Fonts.Bold,
    fontSize: 14,
    color: '#111827',
  },
  timelineWrap: {
    marginTop: 14,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  timelineItemSpacing: {
    paddingBottom: 18,
  },
  timelineMarkerWrap: {
    width: 16,
    alignSelf: 'stretch',
    alignItems: 'center',
    position: 'relative',
  },
  timelineLine: {
    position: 'absolute',
    top: 14,
    bottom: 0,
    width: 1,
    backgroundColor: '#E5E7EB',
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#D1D5DB',
    marginTop: 4,
  },
  timelineDotActive: {
    backgroundColor: '#22C55E',
  },
  rewardTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  rewardAmountText: {
    fontFamily: Fonts.Bold,
    fontSize: 14,
    color: '#334155',
  },
  rewardAmountTextActive: {
    color: '#10B981',
  },
  rewardTypeText: {
    marginTop: 4,
    fontFamily: Fonts.Medium,
    fontSize: 11,
    color: '#94A3B8',
  },
  rewardTimeText: {
    marginLeft: 8,
    paddingTop: 1,
    fontFamily: Fonts.Medium,
    fontSize: 11,
    color: '#94A3B8',
  },
  backBtn: {
    marginTop: 10,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#E8F1FF',
  },
  backBtnText: {
    color: '#0459BA',
    fontFamily: Fonts.Bold,
    fontSize: 13,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 24,
  },
  modalTitle: {
    fontFamily: Fonts.Bold,
    fontSize: 14,
    color: '#0F172A',
    marginBottom: 12,
  },
  modalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  modalRowActive: {
    backgroundColor: '#EFF6FF',
  },
  modalRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  modalRowTitle: {
    fontFamily: Fonts.Bold,
    fontSize: 14,
    color: '#0F172A',
  },
  modalRowSub: {
    marginTop: 2,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: '#64748B',
  },
});
