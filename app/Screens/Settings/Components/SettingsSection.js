'use strict';

import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {Fonts} from '../../../assets/Fonts/Fonts';

const SettingsSection = ({
  title,
  children,
  textAlign,
  writingDirection,
  titleColor,
  cardColor,
  borderColor = '#E5E7EB',
  style,
}) => (
  <View style={[styles.section, style]}>
    {title ? (
      <Text
        style={[
          styles.title,
          {color: titleColor, textAlign, writingDirection},
        ]}>
        {title}
      </Text>
    ) : null}
    <View
      style={[styles.card, {backgroundColor: cardColor, borderColor}]}>
      {children}
    </View>
  </View>
);

export default SettingsSection;

const styles = StyleSheet.create({
  section: {
    marginTop: 20,
  },
  title: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 6,
    marginHorizontal: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    includeFontPadding: false,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
  },
});
