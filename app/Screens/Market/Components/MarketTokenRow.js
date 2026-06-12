'use strict';

import React, {memo} from 'react';
import {Image, StyleSheet, Text, View} from 'react-native';
import AppTouchable from '../../../Global/Components/AppTouchable';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {Colors} from '../../../Global/Theme/Colors';
import {useDirection} from '../../../localization/DirectionProvider';
import {formatCurrency, formatPercent} from '../marketDataHelpers';

export const MARKET_TOKEN_ROW_HEIGHT = 68;

const MarketTokenRow = ({item, isSelected, onPress}) => {
  const {
    rowDirection,
    textAlign,
    writingDirection,
    valueTextAlign,
    numericWritingDirection,
  } = useDirection();

  const change24h = item?.price_change_percentage_24h ?? 0;
  const isUp = change24h >= 0;

  return (
    <AppTouchable
      onPress={() => onPress(item.id)}
      style={[
        styles.tokenRow,
        isSelected && styles.tokenRowSelected,
        {flexDirection: rowDirection},
      ]}>
      <View style={[styles.tokenLeft, {flexDirection: rowDirection}]}>
        <Image source={{uri: item?.image}} style={styles.tokenIcon} />
        <View style={styles.tokenNameWrap}>
          <Text
            style={[styles.tokenName, {textAlign, writingDirection}]}
            numberOfLines={1}>
            {item?.name || '-'}
          </Text>
          <Text
            style={[styles.tokenSymbol, {textAlign, writingDirection: 'ltr'}]}>
            {(item?.symbol || '').toUpperCase()}
          </Text>
        </View>
      </View>
      <View style={styles.tokenRight}>
        <Text
          style={[
            styles.tokenPrice,
            {textAlign: valueTextAlign, writingDirection: numericWritingDirection},
          ]}>
          {formatCurrency(item?.current_price)}
        </Text>
        <Text
          style={[
            styles.tokenChange,
            isUp ? styles.positiveText : styles.negativeText,
            {textAlign: valueTextAlign, writingDirection: numericWritingDirection},
          ]}>
          {formatPercent(change24h)}
        </Text>
      </View>
    </AppTouchable>
  );
};

export default memo(MarketTokenRow);

const styles = StyleSheet.create({
  tokenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 8,
    height: MARKET_TOKEN_ROW_HEIGHT - 8,
  },
  tokenRowSelected: {
    borderColor: Colors.PRIMARY,
    backgroundColor: '#F0F7FF',
  },
  tokenLeft: {
    flex: 1,
    alignItems: 'center',
    minWidth: 0,
    marginEnd: 8,
  },
  tokenIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginEnd: 10,
  },
  tokenNameWrap: {
    flex: 1,
    minWidth: 0,
  },
  tokenName: {
    color: '#111827',
    fontSize: 15,
    fontFamily: Fonts.semiBold,
  },
  tokenSymbol: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
    fontFamily: Fonts.Medium,
  },
  tokenRight: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  tokenPrice: {
    color: '#111827',
    fontSize: 14,
    fontFamily: Fonts.Bold,
  },
  tokenChange: {
    marginTop: 2,
    fontSize: 12,
    fontFamily: Fonts.semiBold,
  },
  positiveText: {
    color: '#16A34A',
  },
  negativeText: {
    color: '#DC2626',
  },
});
