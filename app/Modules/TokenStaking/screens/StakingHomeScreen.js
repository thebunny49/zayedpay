import React, {useCallback, useContext, useRef, useState} from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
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
import {ENABLED_STAKING_TOKENS} from '../config/stakingRegistry';
import {useStakingConnection} from '../context/StakingConnectionContext';
import StakeConnectModal from '../components/StakeConnectModal';
import StakingPoolCard from '../components/StakingPoolCard';
import {stakingStyles as s} from '../theme/stakingTheme';
import {getStakingCredentials} from '../helpers/stakingWalletCredentials';
import {getStakeService} from '../services/getStakeService';
import {
  formatStakeAmount,
  formatStakeUnits,
} from '../helpers/formatStakeAmount';

const StakingHomeScreen = () => {
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const navigation = useNavigation();
  const {rowDirection, textAlign} = useDirection();
  const {connected, disconnect} = useStakingConnection();
  const [connectOpen, setConnectOpen] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [totalStakedDisplay, setTotalStakedDisplay] = useState('0');
  const [activePositionsCount, setActivePositionsCount] = useState(0);

  const walletList = useSelector(state => state.walletReducer.walletList) || [];
  const walletListRef = useRef(walletList);
  walletListRef.current = walletList;

  const connectedAddress = connected?.address;
  const connectedWalletIndex = connected?.walletIndex;

  const summaryFetchRef = useRef(false);
  const summaryLoadedRef = useRef(false);

  const loadSummary = useCallback(async () => {
    if (connectedAddress == null || connectedWalletIndex == null) {
      summaryLoadedRef.current = false;
      setTotalStakedDisplay('0');
      setActivePositionsCount(0);
      setSummaryLoading(false);
      return;
    }
    if (summaryFetchRef.current) {
      return;
    }
    const creds = getStakingCredentials(
      walletListRef.current,
      connectedWalletIndex,
    );
    if (!creds.ok) {
      setSummaryLoading(false);
      return;
    }
    summaryFetchRef.current = true;
    if (!summaryLoadedRef.current) {
      setSummaryLoading(true);
    }
    try {
      let total = 0;
      let count = 0;
      for (const token of ENABLED_STAKING_TOKENS) {
        const service = getStakeService(token.id, {
          privKey: creds.privKey,
          userAddress: creds.address,
        });
        const res = await service.fetchAccountState();
        if (res.status && res.positions?.length) {
          res.positions.forEach(p => {
            if (!p.withdrawn) {
              count += 1;
              try {
                total += parseFloat(
                  formatStakeUnits(p.stakedAmount, token.decimals),
                );
              } catch {
                /* skip */
              }
            }
          });
        }
      }
      setTotalStakedDisplay(formatStakeAmount(total));
      setActivePositionsCount(count);
      summaryLoadedRef.current = true;
    } catch (e) {
      console.log('StakingHome summary', e);
    } finally {
      summaryFetchRef.current = false;
      setSummaryLoading(false);
    }
  }, [connectedAddress, connectedWalletIndex]);

  useFocusEffect(
    useCallback(() => {
      loadSummary();
    }, [loadSummary]),
  );

  const shortAddr = addr =>
    addr?.length > 12 ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : addr;

  const openStake = tokenId => {
    if (!connected) {
      setConnectOpen(true);
      return;
    }
    navigation.navigate('TokenStake', {tokenId});
  };

  return (
    <SafeAreaView style={[s.container, {backgroundColor: theme.background}]}>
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
                  {totalStakedDisplay} SRN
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
              <Text style={[s.heroStatValue, {textAlign}]}>15.5%</Text>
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

        <Text style={[s.sectionTitle, {textAlign}]}>{t('staking.availablePools')}</Text>

        {ENABLED_STAKING_TOKENS.map(token => (
          <StakingPoolCard
            key={token.id}
            token={token}
            connected={!!connected}
            onStake={() => openStake(token.id)}
            onPositions={() => {
              if (!connected) {
                setConnectOpen(true);
                return;
              }
              navigation.navigate('TokenStakePositions', {tokenId: token.id});
            }}
          />
        ))}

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
    </SafeAreaView>
  );
};

export default StakingHomeScreen;
