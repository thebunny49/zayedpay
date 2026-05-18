import React, {memo} from 'react';
import {View, StyleSheet} from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
const SOFT_BG = '#E2E8F0';
const SOFT_HIGHLIGHT = '#F8FAFC';

const PRESETS = {
  hero: {width: 168, height: 22, borderRadius: 8},
  large: {width: 120, height: 20, borderRadius: 7},
  medium: {width: 76, height: 17, borderRadius: 6},
  small: {width: 52, height: 14, borderRadius: 5},
  chip: {width: 64, height: 20, borderRadius: 6},
};

const NumberSkeleton = ({
  size = 'medium',
  width,
  height,
  borderRadius,
  style,
  backgroundColor = SOFT_BG,
  highlightColor = SOFT_HIGHLIGHT,
}) => {
  const preset = PRESETS[size] || PRESETS.medium;
  const w = width ?? preset.width;
  const h = height ?? preset.height;
  const br = borderRadius ?? preset.borderRadius;

  return (
    <View style={[styles.wrap, style]}>
      <SkeletonPlaceholder
        backgroundColor={backgroundColor}
        highlightColor={highlightColor}
        speed={1300}
        borderRadius={br}>
        <SkeletonPlaceholder.Item width={w} height={h} borderRadius={br} />
      </SkeletonPlaceholder>
    </View>
  );
};

export const NumberSkeletonGroup = memo(({children, style}) => (
  <View style={[styles.group, style]}>{children}</View>
));

export default memo(NumberSkeleton);

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
  },
  group: {},
});
