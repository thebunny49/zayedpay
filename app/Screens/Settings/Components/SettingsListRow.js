import React from 'react';
import {View, Text, Image, StyleSheet} from 'react-native';
import AppTouchable from '../../../Global/Components/AppTouchable';
import {Fonts} from '../../../assets/Fonts/Fonts';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {Colors} from '../../../Global/Theme/Colors';

const ROW_LTR = {flexDirection: 'row', direction: 'ltr'};

/**
 * Settings row:
 * - LTR: [icon][text] ……… [chevron or switcher]
 * - RTL: [chevron or switcher] ……… [text][icon at right corner]
 */
const SettingsListRow = ({
  isRtl,
  onPress,
  theme,
  title,
  subtitle,
  iconSource,
  darkIconSource,
  leading,
  style,
}) => {
  const textAlign = isRtl ? 'right' : 'left';

  const chevronNode = (
    <Icon
      type={AppIcons.EvilIcons}
      name={isRtl ? 'chevron-left' : 'chevron-right'}
      color={theme.text}
      size={28}
    />
  );

  const iconNode = (
    <View style={styles.iconCorner}>
      <Image
        source={theme.theme !== 'dark' ? iconSource : darkIconSource || iconSource}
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
          style={[styles.subtitle, {color: theme.greenText, textAlign}]}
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
    <View style={[styles.card, ROW_LTR, style]}>
      {renderSide(startSlot, edgeIsWide)}
      {mainCluster}
      {renderSide(endSlot, edgeIsWide)}
    </View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <AppTouchable onPress={onPress} style={{borderRadius: 10, overflow: 'hidden'}}>
      {content}
    </AppTouchable>
  );
};

export default SettingsListRow;

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 10,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 10,
    elevation: 1,
    shadowColor: Colors.GREY,
    shadowOffset: {width: 0, height: 2},
    alignItems: 'center',
    minHeight: 56,
  },
  sideCol: {
    width: 36,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  sideColWide: {
    width: 'auto',
    minWidth: 112,
    paddingHorizontal: 8,
  },
  clusterLtr: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
  },
  clusterRtl: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    minWidth: 0,
    paddingStart: 4,
  },
  iconCorner: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  icon: {
    width: 30,
    height: 30,
  },
  textBlock: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  title: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
  },
  subtitle: {
    fontFamily: Fonts.Medium,
    fontSize: 12,
    marginTop: 2,
  },
});
