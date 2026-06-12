import React, {useContext, useMemo, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../localization/DirectionProvider';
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

const FILTER_IDS = ['All', 'Flexible', 'Locked'];
const STAKED_POSITIONS = [
  {
    id: 'pos-eth-1',
    symbol: 'ETH',
    stakedAmount: 0.35,
    rewards: 0.0124,
    apy: 4.8,
  },
  {
    id: 'pos-bnb-1',
    symbol: 'BNB',
    stakedAmount: 1.1,
    rewards: 0.034,
    apy: 6.2,
  },
  {
    id: 'pos-matic-1',
    symbol: 'MATIC',
    stakedAmount: 140,
    rewards: 3.45,
    apy: 5.5,
  },
];

const Staking = () => {
  const theme = useContext(themeContext);
  const navigation = useNavigation();
  const {t} = useTranslation();
  const {rowDirection, isRtl} = useDirection();
  const [activeFilter, setActiveFilter] = useState('All');

  const formatLockup = raw => {
    if (!raw) {
      return '';
    }
    const s = String(raw).trim();
    if (s.toLowerCase() === 'flexible') {
      return t('staking.lockupFlexible');
    }
    const m = s.match(/^(\d+)\s*days?$/i);
    if (m) {
      return t('staking.lockupDays', {count: Number(m[1])});
    }
    return s;
  };

  const filterLabel = id => {
    if (id === 'All') {
      return t('staking.filterAll');
    }
    if (id === 'Flexible') {
      return t('staking.filterFlexible');
    }
    return t('staking.filterLocked');
  };

  const filteredPools = useMemo(() => {
    if (activeFilter === 'All') {
      return STAKE_POOLS;
    }
    if (activeFilter === 'Flexible') {
      return STAKE_POOLS.filter(p => p.lockup.toLowerCase() === 'flexible');
    }
    return STAKE_POOLS.filter(p => p.lockup.toLowerCase() !== 'flexible');
  }, [activeFilter]);

  const groupedPositions = useMemo(() => {
    return STAKED_POSITIONS.reduce((acc, row) => {
      const key = row.symbol;
      if (!acc[key]) {
        acc[key] = {
          symbol: key,
          stakedAmount: 0,
          rewards: 0,
          apyWeighted: 0,
        };
      }
      acc[key].stakedAmount += Number(row.stakedAmount || 0);
      acc[key].rewards += Number(row.rewards || 0);
      acc[key].apyWeighted +=
        Number(row.apy || 0) * Number(row.stakedAmount || 0);
      return acc;
    }, {});
  }, []);

  const positionsByToken = useMemo(() => {
    return Object.values(groupedPositions).map(pos => {
      const amount = pos.stakedAmount || 0;
      const avgApy = amount > 0 ? pos.apyWeighted / amount : 0;
      return {
        ...pos,
        avgApy,
      };
    });
  }, [groupedPositions]);

  const hasPositions = positionsByToken.length > 0;
  const totalStakedAmount = useMemo(
    () =>
      positionsByToken.reduce(
        (sum, item) => sum + Number(item.stakedAmount || 0),
        0,
      ),
    [positionsByToken],
  );
  const totalRewards = useMemo(
    () => positionsByToken.reduce((sum, item) => sum + Number(item.rewards || 0), 0),
    [positionsByToken],
  );
  const avgApy = useMemo(() => {
    if (totalStakedAmount <= 0) {
      return 0;
    }
    const weighted = positionsByToken.reduce(
      (sum, item) => sum + Number(item.avgApy || 0) * Number(item.stakedAmount || 0),
      0,
    );
    return weighted / totalStakedAmount;
  }, [positionsByToken, totalStakedAmount]);

  const renderPool = pool => (
    <View key={pool.id} style={styles.poolCard}>
      <View style={[styles.poolHeader, {flexDirection: rowDirection}]}>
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
          <Text style={styles.poolSub}>
            {t('staking.poolSub', {symbol: pool.symbol})}
          </Text>
        </View>
        <View style={styles.poolApyWrap}>
          <Text style={styles.poolApy}>{pool.apy.toFixed(1)}%</Text>
          <Text style={styles.poolApyLabel}>{t('staking.apyLabel')}</Text>
        </View>
      </View>

      <View style={[styles.poolMetaRow, {flexDirection: rowDirection}]}>
        <View style={styles.poolMetaItem}>
          <Text style={styles.poolMetaLabel}>{t('staking.minStake')}</Text>
          <Text style={styles.poolMetaValue}>{pool.minStake}</Text>
        </View>
        <View style={styles.poolMetaDivider} />
        <View style={styles.poolMetaItem}>
          <Text style={styles.poolMetaLabel}>{t('staking.lockup')}</Text>
          <Text style={styles.poolMetaValue}>{formatLockup(pool.lockup)}</Text>
        </View>
        <View style={styles.poolMetaDivider} />
        <View style={styles.poolMetaItem}>
          <Text style={styles.poolMetaLabel}>{t('staking.network')}</Text>
          <Text style={styles.poolMetaValue}>{pool.symbol}</Text>
        </View>
      </View>

      <TouchableOpacity
        activeOpacity={0.9}
        style={[styles.stakeBtn, {backgroundColor: pool.accent, flexDirection: rowDirection}]}
        onPress={() => {
          navigation.navigate('StakingOverview', {pool});
        }}>
        <Text style={styles.stakeBtnText}>{t('staking.stakeToken', {symbol: pool.symbol})}</Text>
        <Icon
          type={AppIcons.Feather}
          name={isRtl ? 'arrow-left' : 'arrow-right'}
          size={16}
          color={'#FFFFFF'}
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <AppMainHeader name={t('staking.title')} leftImage={'backMain'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.heroCard}>
          <View style={[styles.heroTop, {flexDirection: rowDirection}]}>
            <View>
              <Text style={styles.heroLabel}>{t('staking.totalStaked')}</Text>
              <Text style={styles.heroValue}>${totalStakedAmount.toFixed(2)}</Text>
              <Text style={styles.heroSub}>
                {t('staking.heroSub', {
                  amount: totalStakedAmount.toFixed(2),
                  count: positionsByToken.length,
                })}
              </Text>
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

          <View style={[styles.heroStatsRow, {flexDirection: rowDirection}]}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatLabel}>{t('staking.rewardsEarned')}</Text>
              <Text style={styles.heroStatValue}>${totalRewards.toFixed(2)}</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatLabel}>{t('staking.avgApy')}</Text>
              <Text style={styles.heroStatValue}>{avgApy.toFixed(1)}%</Text>
            </View>
          </View>
        </View>

        <View style={[styles.sectionHeader, {flexDirection: rowDirection}]}>
          <Text style={styles.sectionTitle}>{t('tokenStaking.myPositions')}</Text>
          <Text style={styles.sectionMetaText}>{positionsByToken.length}</Text>
        </View>
        {!hasPositions ? (
          <View style={styles.emptyWrap}>
            <Icon
              type={AppIcons.Feather}
              name={'inbox'}
              size={32}
              color={'#9CA3AF'}
            />
            <Text style={styles.emptyText}>{t('tokenStaking.noPositions')}</Text>
          </View>
        ) : (
          positionsByToken.map(position => {
            const linkedPool = STAKE_POOLS.find(
              p => p.symbol === position.symbol,
            );
            const accent = linkedPool?.accent || '#2563EB';
            return (
              <View key={`token-pos-${position.symbol}`} style={styles.positionCard}>
                <View style={[styles.positionRow, {flexDirection: rowDirection}]}>
                  <View
                    style={[
                      styles.positionBadge,
                      {borderColor: accent, backgroundColor: `${accent}20`},
                    ]}>
                    <Text style={[styles.positionBadgeText, {color: accent}]}>
                      {position.symbol}
                    </Text>
                  </View>
                  <View style={styles.positionMain}>
                    <Text style={styles.positionAmount}>
                      {position.stakedAmount.toFixed(4)} {position.symbol}
                    </Text>
                    <Text style={styles.positionSub}>
                      {t('tokenStaking.reward')}: {position.rewards.toFixed(4)}{' '}
                      {position.symbol}
                    </Text>
                  </View>
                  <View style={styles.positionApyWrap}>
                    <Text style={styles.positionApy}>{position.avgApy.toFixed(1)}%</Text>
                    <Text style={styles.positionApyLabel}>{t('staking.apyLabel')}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  activeOpacity={0.9}
                  style={[styles.positionManageBtn, {flexDirection: rowDirection}]}
                  onPress={() => {
                    navigation.navigate('StakingOverview', {
                      pool: linkedPool || STAKE_POOLS[0],
                    });
                  }}>
                  <Text style={styles.positionManageBtnText}>
                    {t('tokenStaking.viewPositions')}
                  </Text>
                  <Icon
                    type={AppIcons.Feather}
                    name={isRtl ? 'arrow-left' : 'arrow-right'}
                    size={14}
                    color={'#0459BA'}
                  />
                </TouchableOpacity>
              </View>
            );
          })
        )}

        <View style={[styles.sectionHeader, {flexDirection: rowDirection}]}>
          <Text style={styles.sectionTitle}>{t('staking.availablePools')}</Text>
          <View style={[styles.filterRow, {flexDirection: rowDirection}]}>
            {FILTER_IDS.map(item => {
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
                    {filterLabel(item)}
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
            <Text style={styles.emptyText}>{t('staking.emptyFilter')}</Text>
          </View>
        ) : (
          filteredPools.map(renderPool)
        )}

        <View style={[styles.infoCard, {flexDirection: rowDirection}]}>
          <View style={styles.infoIconWrap}>
            <Icon
              type={AppIcons.Feather}
              name={'info'}
              size={16}
              color={'#0459BA'}
            />
          </View>
          <View style={styles.infoTextWrap}>
            <Text style={styles.infoTitle}>{t('staking.aboutTitle')}</Text>
            <Text style={styles.infoBody}>{t('staking.aboutBody')}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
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
  sectionMetaText: {
    fontFamily: Fonts.Bold,
    fontSize: 14,
    color: '#64748B',
  },
  positionCard: {
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    padding: 12,
  },
  positionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  positionBadge: {
    minWidth: 44,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  positionBadgeText: {
    fontFamily: Fonts.Bold,
    fontSize: 12,
  },
  positionMain: {
    flex: 1,
    marginStart: 10,
    minWidth: 0,
  },
  positionAmount: {
    fontFamily: Fonts.Bold,
    fontSize: 15,
    color: '#0F172A',
  },
  positionSub: {
    marginTop: 2,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: '#6B7280',
  },
  positionApyWrap: {
    alignItems: 'flex-end',
  },
  positionApy: {
    fontFamily: Fonts.Bold,
    fontSize: 16,
    color: '#16A34A',
  },
  positionApyLabel: {
    fontFamily: Fonts.Medium,
    fontSize: 11,
    color: '#6B7280',
  },
  positionManageBtn: {
    marginTop: 10,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BEDDDF',
    backgroundColor: '#E8F1FF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  positionManageBtnText: {
    fontFamily: Fonts.Bold,
    fontSize: 12,
    color: '#0459BA',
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
