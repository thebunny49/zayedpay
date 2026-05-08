import React, {useContext, useMemo, useState} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import AppMainHeader from '../../Global/Components/AppMainHeader';
import Icon, {AppIcons} from '../../Global/Components/AppIcons';
import {Fonts} from '../../assets/Fonts/Fonts';
import themeContext from '../../Global/Theme/themeContext';

const STAKE_POOLS = [
  {
    id: 'eth',
    symbol: 'ETH',
    name: 'Ethereum',
    apy: 4.8,
    minStake: '0.01 ETH',
    lockup: 'Flexible',
    accent: '#6B7CFF',
    accentSoft: '#EEF1FF',
  },
  {
    id: 'bnb',
    symbol: 'BNB',
    name: 'BNB Smart Chain',
    apy: 6.2,
    minStake: '0.05 BNB',
    lockup: '30 days',
    accent: '#F0B90B',
    accentSoft: '#FFF7DD',
  },
  {
    id: 'matic',
    symbol: 'MATIC',
    name: 'Polygon',
    apy: 5.5,
    minStake: '1 MATIC',
    lockup: 'Flexible',
    accent: '#8247E5',
    accentSoft: '#F1E9FF',
  },
  {
    id: 'sol',
    symbol: 'SOL',
    name: 'Solana',
    apy: 7.1,
    minStake: '0.1 SOL',
    lockup: '14 days',
    accent: '#14F195',
    accentSoft: '#E1FBEE',
  },
];

const FILTERS = ['All', 'Flexible', 'Locked'];

const Staking = () => {
  const theme = useContext(themeContext);
  const navigation = useNavigation();
  const [activeFilter, setActiveFilter] = useState('All');

  const filteredPools = useMemo(() => {
    if (activeFilter === 'All') {
      return STAKE_POOLS;
    }
    if (activeFilter === 'Flexible') {
      return STAKE_POOLS.filter(p => p.lockup.toLowerCase() === 'flexible');
    }
    return STAKE_POOLS.filter(p => p.lockup.toLowerCase() !== 'flexible');
  }, [activeFilter]);

  const renderPool = pool => (
    <View key={pool.id} style={styles.poolCard}>
      <View style={styles.poolHeader}>
        <View
          style={[
            styles.poolBadge,
            {backgroundColor: pool.accentSoft, borderColor: pool.accent},
          ]}>
          <Text style={[styles.poolBadgeText, {color: pool.accent}]}>
            {pool.symbol}
          </Text>
        </View>
        <View style={styles.poolHeaderText}>
          <Text style={styles.poolName}>{pool.name}</Text>
          <Text style={styles.poolSub}>Stake {pool.symbol} • Earn rewards</Text>
        </View>
        <View style={styles.poolApyWrap}>
          <Text style={styles.poolApy}>{pool.apy.toFixed(1)}%</Text>
          <Text style={styles.poolApyLabel}>APY</Text>
        </View>
      </View>

      <View style={styles.poolMetaRow}>
        <View style={styles.poolMetaItem}>
          <Text style={styles.poolMetaLabel}>Min stake</Text>
          <Text style={styles.poolMetaValue}>{pool.minStake}</Text>
        </View>
        <View style={styles.poolMetaDivider} />
        <View style={styles.poolMetaItem}>
          <Text style={styles.poolMetaLabel}>Lockup</Text>
          <Text style={styles.poolMetaValue}>{pool.lockup}</Text>
        </View>
        <View style={styles.poolMetaDivider} />
        <View style={styles.poolMetaItem}>
          <Text style={styles.poolMetaLabel}>Network</Text>
          <Text style={styles.poolMetaValue}>{pool.symbol}</Text>
        </View>
      </View>

      <TouchableOpacity
        activeOpacity={0.9}
        style={[styles.stakeBtn, {backgroundColor: pool.accent}]}
        onPress={() => {
          navigation.navigate('StakingOverview', {pool});
        }}>
        <Text style={styles.stakeBtnText}>Stake {pool.symbol}</Text>
        <Icon
          type={AppIcons.Feather}
          name={'arrow-right'}
          size={16}
          color={'#FFFFFF'}
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, {backgroundColor: theme.background}]}>
      <AppMainHeader name={'Staking'} leftImage={'backMain'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.heroLabel}>Total Staked</Text>
              <Text style={styles.heroValue}>$0.00</Text>
              <Text style={styles.heroSub}>≈ 0 across 0 pools</Text>
            </View>
            <View style={styles.heroIconWrap}>
              <Icon
                type={AppIcons.Feather}
                name={'trending-up'}
                size={22}
                color={'#FFFFFF'}
              />
            </View>
          </View>

          <View style={styles.heroStatsRow}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatLabel}>Rewards earned</Text>
              <Text style={styles.heroStatValue}>$0.00</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatLabel}>Avg. APY</Text>
              <Text style={styles.heroStatValue}>5.9%</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Available Pools</Text>
          <View style={styles.filterRow}>
            {FILTERS.map(item => {
              const isActive = item === activeFilter;
              return (
                <TouchableOpacity
                  key={item}
                  activeOpacity={0.85}
                  onPress={() => setActiveFilter(item)}
                  style={[
                    styles.filterChip,
                    isActive && styles.filterChipActive,
                  ]}>
                  <Text
                    style={[
                      styles.filterChipText,
                      isActive && styles.filterChipTextActive,
                    ]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {filteredPools.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Icon
              type={AppIcons.Feather}
              name={'inbox'}
              size={32}
              color={'#9CA3AF'}
            />
            <Text style={styles.emptyText}>No pools match this filter</Text>
          </View>
        ) : (
          filteredPools.map(renderPool)
        )}

        <View style={styles.infoCard}>
          <View style={styles.infoIconWrap}>
            <Icon
              type={AppIcons.Feather}
              name={'info'}
              size={16}
              color={'#0459BA'}
            />
          </View>
          <View style={styles.infoTextWrap}>
            <Text style={styles.infoTitle}>About staking</Text>
            <Text style={styles.infoBody}>
              Earn passive rewards by locking your assets in supported pools.
              APYs are estimates and may vary based on network conditions.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Staking;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 12,
    paddingBottom: 32,
  },
  heroCard: {
    marginTop: 12,
    borderRadius: 18,
    backgroundColor: '#0459BA',
    padding: 16,
    shadowColor: '#0459BA',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 4,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroLabel: {
    color: '#C8DEF7',
    fontFamily: Fonts.Medium,
    fontSize: 13,
  },
  heroValue: {
    marginTop: 6,
    color: '#FFFFFF',
    fontFamily: Fonts.Bold,
    fontSize: 28,
  },
  heroSub: {
    marginTop: 4,
    color: '#C8DEF7',
    fontFamily: Fonts.Medium,
    fontSize: 12,
  },
  heroIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroStatsRow: {
    marginTop: 18,
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  heroStat: {flex: 1},
  heroStatLabel: {
    color: '#C8DEF7',
    fontFamily: Fonts.Medium,
    fontSize: 11,
  },
  heroStatValue: {
    marginTop: 2,
    color: '#FFFFFF',
    fontFamily: Fonts.Bold,
    fontSize: 16,
  },
  heroStatDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginHorizontal: 8,
  },
  sectionHeader: {
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: Fonts.Bold,
    fontSize: 16,
    color: '#111827',
  },
  filterRow: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 999,
    padding: 4,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  filterChipActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  filterChipText: {
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: '#6B7280',
  },
  filterChipTextActive: {
    color: '#0459BA',
    fontFamily: Fonts.Bold,
  },
  poolCard: {
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    padding: 14,
  },
  poolHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  poolBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  poolBadgeText: {
    fontFamily: Fonts.Bold,
    fontSize: 13,
  },
  poolHeaderText: {
    flex: 1,
    marginLeft: 12,
    minWidth: 0,
  },
  poolName: {
    fontFamily: Fonts.Bold,
    fontSize: 15,
    color: '#111827',
  },
  poolSub: {
    marginTop: 2,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: '#6B7280',
  },
  poolApyWrap: {
    alignItems: 'flex-end',
  },
  poolApy: {
    fontFamily: Fonts.Bold,
    fontSize: 18,
    color: '#16A34A',
  },
  poolApyLabel: {
    fontFamily: Fonts.Medium,
    fontSize: 11,
    color: '#6B7280',
  },
  poolMetaRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  poolMetaItem: {
    flex: 1,
  },
  poolMetaLabel: {
    fontFamily: Fonts.Medium,
    fontSize: 11,
    color: '#6B7280',
  },
  poolMetaValue: {
    marginTop: 2,
    fontFamily: Fonts.Bold,
    fontSize: 13,
    color: '#111827',
  },
  poolMetaDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 6,
  },
  stakeBtn: {
    marginTop: 14,
    height: 44,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stakeBtnText: {
    color: '#FFFFFF',
    fontFamily: Fonts.Bold,
    fontSize: 14,
    marginRight: 6,
  },
  emptyWrap: {
    marginTop: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  emptyText: {
    marginTop: 8,
    fontFamily: Fonts.Medium,
    color: '#6B7280',
    fontSize: 13,
  },
  infoCard: {
    marginTop: 18,
    flexDirection: 'row',
    backgroundColor: '#E8F1FF',
    borderColor: '#BEDDDF',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  infoIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTextWrap: {
    flex: 1,
    marginLeft: 10,
  },
  infoTitle: {
    fontFamily: Fonts.Bold,
    fontSize: 13,
    color: '#0459BA',
  },
  infoBody: {
    marginTop: 2,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: '#1F2937',
    lineHeight: 18,
  },
});
