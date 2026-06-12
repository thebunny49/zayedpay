'use strict';

import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import ToggleSwitch from 'toggle-switch-react-native';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {Fonts} from '../../../assets/Fonts/Fonts';
import {Colors} from '../../../Global/Theme/Colors';

const ROW_LTR = {flexDirection: 'row'};

const SecurityOptionRow = ({
  isRtl,
  theme,
  title,
  subtitle,
  iconType,
  iconName,
  iconBg,
  iconColor,
  isOn,
  onToggle,
  inGroup = false,
  isLast = false,
}) => {
  const textAlign = isRtl ? 'right' : 'left';
  const isDark = theme?.theme === 'dark';
  const dividerColor = isDark ? '#1F2937' : '#F1F5F9';
  const subtitleColor = isDark ? theme.greenText : '#64748B';

  return (
    <View
      style={[
        styles.row,
        inGroup && styles.rowGrouped,
        inGroup && !isLast && {borderBottomWidth: 1, borderBottomColor: dividerColor},
        ROW_LTR,
      ]}>
      <View
        style={[
          styles.iconWrap,
          {backgroundColor: iconBg || (isDark ? '#1E3A5F' : '#EEF4FF')},
        ]}>
        <Icon
          type={iconType}
          name={iconName}
          color={iconColor || Colors.PRIMARY}
          size={20}
        />
      </View>

      <View style={styles.textBlock}>
        <Text style={[styles.title, {color: theme.text, textAlign}]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, {color: subtitleColor, textAlign}]}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <View style={styles.switchWrap}>
        <ToggleSwitch
          isOn={isOn}
          onColor={theme.primary || Colors.PRIMARY}
          offColor={isDark ? '#374151' : '#CBD5E1'}
          circleColor={Colors.WHITE}
          size="medium"
          onToggle={onToggle}
        />
      </View>
    </View>
  );
};

export default SecurityOptionRow;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    minHeight: 72,
    shadowColor: '#111827',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 2},
    elevation: 1,
  },
  rowGrouped: {
    marginHorizontal: 0,
    marginTop: 0,
    borderRadius: 0,
    borderWidth: 0,
    shadowOpacity: 0,
    elevation: 0,
    backgroundColor: 'transparent',
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textBlock: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 12,
  },
  title: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
  },
  subtitle: {
    // marginTop: 3,
    fontFamily: Fonts.Medium,
    fontSize: 12,
    lineHeight: 17,
  },
  switchWrap: {
    flexShrink: 0,
  },
});
