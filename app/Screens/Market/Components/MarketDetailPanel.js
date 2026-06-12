'use strict';

import React from 'react';
import {Image, StyleSheet, Text, View} from 'react-native';
import AppTouchable from '../../../Global/Components/AppTouchable';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {Colors} from '../../../Global/Theme/Colors';
import NumberSkeleton from '../../../Global/Components/NumberSkeleton';
import {useDirection} from '../../../localization/DirectionProvider';
import {
  formatCurrency,
  formatNumber,
  formatPercent,
} from '../marketDataHelpers';

const StatItem = ({label, value, loading}) => (
  <View style={styles.statItem}>
    <Text style={[styles.statLabel, styles.statTextLeft]}>{label}</Text>
    {loading ? (
      <NumberSkeleton size="small" width={64} />
    ) : (
      <Text style={[styles.statValue, styles.statTextLeft]} numberOfLines={1}>
        {value}
      </Text>
    )}
  </View>
);

const MarketDetailPanel = ({
  token,
  display,
  loading = false,
  statsLoading = false,
  expanded,
  onToggleExpand,
  t,
}) => {
  const {rowDirection, textAlign, writingDirection, numericWritingDirection} =
    useDirection();

  if (!token) {
    return null;
  }

  const change24h = display?.change24h ?? 0;
  const isPositive = change24h >= 0;

  return (
    <View style={styles.panel}>
      <View style={[styles.summaryRow, {flexDirection: rowDirection}]}>
        <Image source={{uri: token.image}} style={styles.tokenIcon} />
        <View style={styles.summaryText}>
          <View style={[styles.nameRow, {flexDirection: rowDirection}]}>
            <Text
              style={[styles.tokenName, {textAlign, writingDirection}]}
              numberOfLines={1}>
              {token.name || '-'}
            </Text>
            <Text
              style={[
                styles.tokenSymbol,
                {writingDirection: 'ltr'},
              ]}>
              {(token.symbol || '').toUpperCase()}
            </Text>
          </View>
          {loading ? (
            <NumberSkeleton size="medium" width={120} />
          ) : (
            <Text
              style={[
                styles.priceText,
                {textAlign, writingDirection: numericWritingDirection},
              ]}>
              {formatCurrency(display?.currentPrice)}
            </Text>
          )}
        </View>
        <View style={styles.summaryRight}>
          {loading ? (
            <NumberSkeleton size="chip" width={56} />
          ) : (
            <Text
              style={[
                styles.changeText,
                isPositive ? styles.positiveText : styles.negativeText,
                {writingDirection: 'ltr'},
              ]}>
              {formatPercent(change24h)}
            </Text>
          )}
          {display?.rank != null && display.rank !== '' ? (
            <Text style={[styles.rankText, {writingDirection: 'ltr'}]}>
              #{display.rank}
            </Text>
          ) : null}
        </View>
      </View>

      <AppTouchable
        onPress={onToggleExpand}
        style={[styles.expandRow, {flexDirection: rowDirection}]}>
        <Text style={[styles.expandLabel, {textAlign, writingDirection}]}>
          {expanded
            ? t('marketScreen.hideDetails')
            : t('marketScreen.showDetails')}
        </Text>
        <Icon
          type={AppIcons.Feather}
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={Colors.PRIMARY}
        />
      </AppTouchable>

      {expanded ? (
        <View style={styles.statsGrid}>
          <View style={[styles.statsRow, {flexDirection: rowDirection}]}>
            <StatItem
              label={t('marketScreen.marketCap')}
              value={`$${formatNumber(display?.marketCap)}`}
              loading={statsLoading}
            />
            <StatItem
              label={t('marketScreen.volume24h')}
              value={`$${formatNumber(display?.volume24h)}`}
              loading={statsLoading}
            />
          </View>
          <View style={[styles.statsRow, {flexDirection: rowDirection}]}>
            <StatItem
              label={t('marketScreen.circulatingSupply')}
              value={formatNumber(display?.circulatingSupply)}
              loading={statsLoading}
            />
            <StatItem
              label={t('marketScreen.allTimeHigh')}
              value={formatCurrency(display?.ath)}
              loading={statsLoading}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
};

export default MarketDetailPanel;

const styles = StyleSheet.create({
  panel: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 10,
    marginBottom: 12,
  },
  summaryRow: {
    alignItems: 'center',
  },
  tokenIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginEnd: 12,
  },
  summaryText: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  tokenName: {
    fontFamily: Fonts.Bold,
    fontSize: 16,
    color: '#111827',
    marginEnd: 6,
  },
  tokenSymbol: {
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: '#64748B',
  },
  priceText: {
    marginTop: 4,
    fontFamily: Fonts.Bold,
    fontSize: 20,
    color: Colors.PRIMARY,
  },
  summaryRight: {
    alignItems: 'flex-end',
    marginStart: 8,
  },
  changeText: {
    fontFamily: Fonts.Bold,
    fontSize: 14,
  },
  rankText: {
    marginTop: 4,
    fontFamily: Fonts.Medium,
    fontSize: 11,
    color: '#94A3B8',
  },
  positiveText: {
    color: '#16A34A',
  },
  negativeText: {
    color: '#DC2626',
  },
  expandRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  expandLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.PRIMARY,
    flex: 1,
  },
  statsGrid: {
    marginTop: 10,
  },
  statsRow: {
    marginBottom: 8,
  },
  statItem: {
    flex: 1,
    marginEnd: 4,
    marginStart: 4,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#EEF2F7',
  },
  statTextLeft: {
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  statLabel: {
    fontFamily: Fonts.Medium,
    fontSize: 11,
    color: '#64748B',
    marginBottom: 4,
  },
  statValue: {
    fontFamily: Fonts.Bold,
    fontSize: 13,
    color: '#111827',
  },
});
