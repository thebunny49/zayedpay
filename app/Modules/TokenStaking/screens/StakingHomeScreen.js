import React, {useCallback, useContext, useRef, useState} from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import themeContext from '../../../Global/Theme/themeContext';
import AppMainHeader from '../../../Global/Components/AppMainHeader';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {useDirection} from '../../../localization/DirectionProvider';
import {
  getActiveStakingPlansApi,
  getActiveStakingTokensApi,
} from '../../../api/Actions';
import {useStakingConnection} from '../context/StakingConnectionContext';
import StakeConnectModal from '../components/StakeConnectModal';
import StakingPoolCard from '../components/StakingPoolCard';
import {stakingStyles as s} from '../theme/stakingTheme';
import {fetchApiStakesForWalletSlot} from '../services/apiStakeService';
import {enrichStakingPools} from '../helpers/enrichStakingPools';
import {
  computeAverageApy,
  mergeStakingPools,
} from '../helpers/mapActiveStakingPlans';
import {formatStakeAmount} from '../helpers/formatStakeAmount';

const StakingHomeScreen = () => {
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const navigation = useNavigation();
  const {rowDirection, textAlign} = useDirection();
  const {connected, disconnect} = useStakingConnection();
  const [connectOpen, setConnectOpen] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [plansLoading, setPlansLoading] = useState(true);
  const [stakingPools, setStakingPools] = useState([]);
  const [avgApyDisplay, setAvgApyDisplay] = useState('0');
  const [totalStakedDisplay, setTotalStakedDisplay] = useState('0');
  const [activePositionsCount, setActivePositionsCount] = useState(0);
  const [summaryLabel, setSummaryLabel] = useState('');

  const walletList = useSelector(state => state.walletReducer.walletList) || [];
  const walletListRef = useRef(walletList);
  walletListRef.current = walletList;

  const connectedAddress = connected?.address;
  const connectedWalletIndex = connected?.walletIndex;

  const summaryFetchRef = useRef(false);
  const summaryLoadedRef = useRef(false);
  const plansFetchRef = useRef(false);
  const plansLoadedRef = useRef(false);

  const loadActivePlans = useCallback(async () => {
    if (plansFetchRef.current) {
      return;
    }
    plansFetchRef.current = true;
    if (!plansLoadedRef.current && stakingPools.length === 0) {
      setPlansLoading(true);
    }
    try {
      const [plansRes, tokensRes] = await Promise.all([
        getActiveStakingPlansApi(),
        getActiveStakingTokensApi(),
      ]);
      const pools = enrichStakingPools(mergeStakingPools(plansRes?.data), {
        activeTokens: tokensRes?.data,
      });
      setStakingPools(pools);
      const avg = computeAverageApy(pools);
      setAvgApyDisplay(avg > 0 ? avg.toFixed(1) : '0');
      plansLoadedRef.current = true;
    } catch (e) {
      console.log('StakingHome active plans', e);
      if (!plansLoadedRef.current) {
        setStakingPools([]);
      }
    } finally {
      plansFetchRef.current = false;
      setPlansLoading(false);
    }
  }, [stakingPools.length]);

  const loadSummary = useCallback(async () => {
    if (connectedWalletIndex == null) {
      summaryLoadedRef.current = false;
      setTotalStakedDisplay('0');
      setActivePositionsCount(0);
      setSummaryLabel('');
      setSummaryLoading(false);
      return;
    }
    if (summaryFetchRef.current) {
      return;
    }
    summaryFetchRef.current = true;
    if (!summaryLoadedRef.current) {
      setSummaryLoading(true);
    }
    try {
      let total = 0;
      let count = 0;
      const symbols = new Set();

      const apiRes = await fetchApiStakesForWalletSlot(
        walletListRef.current,
        connectedWalletIndex,
      );
      if (apiRes.status && apiRes.data?.length) {
        apiRes.data.forEach(record => {
          if (record?.status === 'Active') {
            count += 1;
            total += parseFloat(record.amount) || 0;
            if (record.currencySymbol) {
              symbols.add(record.currencySymbol);
            }
          }
        });
      }

      setTotalStakedDisplay(formatStakeAmount(total));
      setActivePositionsCount(count);
      setSummaryLabel(
        symbols.size === 1
          ? [...symbols][0]
          : '',
      );
      summaryLoadedRef.current = true;
    } catch (e) {
      console.log('StakingHome summary', e);
    } finally {
      summaryFetchRef.current = false;
      setSummaryLoading(false);
    }
  }, [connectedWalletIndex, t]);

  useFocusEffect(
    useCallback(() => {
      loadActivePlans();
      loadSummary();
    }, [loadActivePlans, loadSummary]),
  );

  const shortAddr = addr =>
    addr?.length > 12 ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : addr;

  const openStake = pool => {
    if (!connected) {
      setConnectOpen(true);
      return;
    }
    navigation.navigate('ApiStake', {pool});
  };

  const openPositions = pool => {
    if (!connected) {
      setConnectOpen(true);
      return;
    }
    navigation.navigate('ApiStakePositions', {
      symbol: pool?.symbol,
      poolId: pool?.id,
    });
  };

  const openAllPositions = () => {
    if (!connected) {
      setConnectOpen(true);
      return;
    }
    navigation.navigate('ApiStakePositions', {});
  };

  return (
    <View style={[s.container, {backgroundColor: theme.background}]}>
      <AppMainHeader name={t('staking.title')} leftImage="backMain" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scrollContent}>
        <View style={s.heroCard}>
          <View style={[s.heroTop, {flexDirection: rowDirection}]}>
            <View style={{flex: 1}}>
              <Text style={[s.heroLabel, {textAlign}]}>{t('staking.totalStaked')}</Text>
              {summaryLoading ? (
                <ActivityIndicator
                  color="#FFFFFF"
                  style={{marginTop: 10, alignSelf: 'flex-start'}}
                />
              ) : (
                <Text style={[s.heroValue, {textAlign}]} numberOfLines={1}>
                  {totalStakedDisplay}
                  {summaryLabel ? ` ${summaryLabel}` : ''}
                </Text>
              )}
              <Text style={[s.heroSub, {textAlign}]}>
                {t('staking.heroSub', {
                  amount: totalStakedDisplay,
                  count: activePositionsCount,
                })}
              </Text>
            </View>
            <View style={s.heroIconWrap}>
              <Icon
                type={AppIcons.Feather}
                name="trending-up"
                size={22}
                color="#FFFFFF"
              />
            </View>
          </View>

          <View style={[s.heroStatsRow, {flexDirection: rowDirection}]}>
            <View style={s.heroStat}>
              <Text style={[s.heroStatLabel, {textAlign}]}>
                {t('tokenStaking.activePositions')}
              </Text>
              <Text style={[s.heroStatValue, {textAlign}]}>
                {activePositionsCount}
              </Text>
            </View>
            <View style={s.heroStatDivider} />
            <View style={s.heroStat}>
              <Text style={[s.heroStatLabel, {textAlign}]}>
                {t('staking.avgApy')}
              </Text>
              <Text style={[s.heroStatValue, {textAlign}]}>
                {avgApyDisplay}%
              </Text>
            </View>
          </View>

          <View style={s.connectStrip}>
            {connected ? (
              <>
                <Text style={[s.heroLabel, {textAlign}]}>
                  {t('tokenStaking.connect.linked')}
                </Text>
                <Text style={[s.connectStripAddr, {textAlign}]} numberOfLines={1}>
                  {shortAddr(connected.address)}
                </Text>
                <TouchableOpacity onPress={disconnect} style={s.connectLink}>
                  <Text style={s.connectLinkText}>
                    {t('tokenStaking.connect.disconnect')}
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={[s.heroSub, {textAlign}]}>
                  {t('tokenStaking.connect.heroHint')}
                </Text>
                <TouchableOpacity
                  onPress={() => setConnectOpen(true)}
                  style={s.connectLink}>
                  <Text style={s.connectLinkText}>
                    {t('tokenStaking.connect.connectCta')}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {connected && activePositionsCount > 0 ? (
          <TouchableOpacity
            activeOpacity={0.85}
            style={[s.secondaryOutlineBtn, {marginTop: 18}]}
            onPress={openAllPositions}>
            <Text style={s.secondaryOutlineBtnText}>
              {t('tokenStaking.viewPositions')} ({activePositionsCount})
            </Text>
          </TouchableOpacity>
        ) : null}

        <Text style={[s.sectionTitle, {textAlign}]}>{t('staking.availablePools')}</Text>

        {plansLoading ? (
          <ActivityIndicator
            color="#0459BA"
            style={{marginTop: 24, alignSelf: 'center'}}
          />
        ) : stakingPools.length === 0 ? (
          <View style={s.emptyWrap}>
            <Text style={s.emptyText}>{t('tokenStaking.noActivePlans')}</Text>
          </View>
        ) : (
          stakingPools.map(pool => (
            <StakingPoolCard
              key={pool.id}
              token={pool}
              connected={!!connected}
              stakeEnabled={pool.stakeEnabled}
              onStake={() => openStake(pool)}
              onPositions={() => openPositions(pool)}
            />
          ))
        )}

        <View style={[s.infoCard, {flexDirection: rowDirection}]}>
          <View style={s.infoIconWrap}>
            <Icon type={AppIcons.Feather} name="info" size={16} color="#0459BA" />
          </View>
          <View style={s.infoTextWrap}>
            <Text style={[s.infoTitle, {textAlign}]}>{t('staking.aboutTitle')}</Text>
            <Text style={[s.infoBody, {textAlign}]}>{t('staking.aboutBody')}</Text>
          </View>
        </View>
      </ScrollView>

      <StakeConnectModal
        visible={connectOpen}
        onClose={() => setConnectOpen(false)}
        onConnected={() => loadSummary()}
      />
    </View>
  );
};

export default StakingHomeScreen;
