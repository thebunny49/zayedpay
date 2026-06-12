'use strict';

import React from 'react';
import {View, Text, Image, StyleSheet} from 'react-native';
import AppTouchable from '../../../Global/Components/AppTouchable';
import {Fonts} from '../../../assets/Fonts/Fonts';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';

const ROW_LTR = {flexDirection: 'row'};

/**
 * Settings row — standalone card or grouped inside SettingsSection.
 */
const SettingsListRow = ({
  isRtl,
  onPress,
  theme,
  title,
  subtitle,
  iconSource,
  darkIconSource,
  iconBg,
  leading,
  inGroup = false,
  isLast = false,
  style,
}) => {
  const textAlign = isRtl ? 'right' : 'left';
  const isDark = theme?.theme === 'dark';
  const dividerColor = isDark ? '#1F2937' : '#F1F5F9';
  const chevronColor = isDark ? '#9CA3AF' : '#94A3B8';
  const subtitleColor = isDark ? theme.greenText : '#64748B';

  const chevronNode = (
    <Icon
      type={AppIcons.Feather}
      name={isRtl ? 'chevron-left' : 'chevron-right'}
      color={chevronColor}
      size={20}
    />
  );

  const iconNode = (
    <View
      style={[
        styles.iconWrap,
        {backgroundColor: iconBg || (isDark ? '#1E3A5F' : '#EEF4FF')},
      ]}>
      <Image
        source={isDark ? darkIconSource || iconSource : iconSource}
        style={styles.icon}
        resizeMode="contain"
      />
    </View>
  );

  const textNode = (
    <View style={styles.textBlock}>
      <Text
        style={[styles.title, {color: theme.text, textAlign}]}
        numberOfLines={1}>
        {title}
      </Text>
      {subtitle ? (
        <Text
          style={[styles.subtitle, {color: subtitleColor, textAlign}]}
          numberOfLines={2}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );

  const edgeSlot = leading ?? (onPress ? chevronNode : null);
  const edgeIsWide = Boolean(leading);

  const startSlot = isRtl ? edgeSlot : null;
  const endSlot = !isRtl ? edgeSlot : null;

  const mainCluster = isRtl ? (
    <View style={styles.clusterRtl}>
      {textNode}
      {iconNode}
    </View>
  ) : (
    <View style={styles.clusterLtr}>
      {iconNode}
      {textNode}
    </View>
  );

  const renderSide = (slot, wide) =>
    slot ? (
      <View style={[styles.sideCol, wide && styles.sideColWide]}>{slot}</View>
    ) : null;

  const content = (
    <View
      style={[
        styles.card,
        inGroup && styles.cardGrouped,
        inGroup && !isLast && {borderBottomWidth: 1, borderBottomColor: dividerColor},
        ROW_LTR,
        style,
      ]}>
      {renderSide(startSlot, edgeIsWide)}
      {mainCluster}
      {renderSide(endSlot, edgeIsWide)}
    </View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <AppTouchable onPress={onPress} activeOpacity={0.7}>
      {content}
    </AppTouchable>
  );
};

export default SettingsListRow;

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 10,
    marginTop: 10,
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderRadius: 16,
    alignItems: 'center',
    minHeight: 60,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    shadowColor: '#111827',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 2},
    elevation: 1,
  },
  cardGrouped: {
    marginHorizontal: 0,
    marginTop: 0,
    borderRadius: 0,
    borderWidth: 0,
    shadowOpacity: 0,
    elevation: 0,
    backgroundColor: 'transparent',
  },
  sideCol: {
    width: 28,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  sideColWide: {
    width: 'auto',
    minWidth: 112,
    paddingHorizontal: 4,
  },
  clusterLtr: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    minWidth: 0,
  },
  clusterRtl: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
    minWidth: 0,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 1,
  },
  icon: {
    width: 22,
    height: 22,
  },
  textBlock: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingTop: 2,
  },
  title: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    lineHeight: 18,
    includeFontPadding: false,
  },
  subtitle: {
    fontFamily: Fonts.Medium,
    fontSize: 12,
    marginTop: 1,
    lineHeight: 16,
    includeFontPadding: false,
  },
});
