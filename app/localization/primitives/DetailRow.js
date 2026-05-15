import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {Fonts} from '../../assets/Fonts/Fonts';
import {useDirection} from '../DirectionProvider';

/** Key-value row for detail cards (Market, WalletHistory, Settings). */
export const DetailRow = ({label, value, valueColor, style}) => {
  const {rowDirection, textAlign, writingDirection, valueTextAlign, numericWritingDirection} =
    useDirection();

  return (
    <View style={[styles.row, {flexDirection: rowDirection}, style]}>
      <Text style={[styles.label, {textAlign, writingDirection}]}>{label}</Text>
      <Text
        style={[
          styles.value,
          {textAlign: valueTextAlign, writingDirection: numericWritingDirection},
          valueColor != null ? {color: valueColor} : null,
        ]}>
        {value}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  label: {
    fontFamily: Fonts.Regular,
    color: '#6B7280',
    fontSize: 12,
    flex: 1,
  },
  value: {
    fontFamily: Fonts.Bold,
    fontSize: 12,
    maxWidth: '58%',
  },
});
