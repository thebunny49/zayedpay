import React, {memo} from 'react';
import {View, StyleSheet} from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import NumberSkeleton, {
  NumberSkeletonGroup,
} from '../../../Global/Components/NumberSkeleton';

const ROWS = [0, 1, 2, 3, 4, 5, 6, 7];

const MarketListSkeleton = () => {
  return (
    <View style={styles.wrap}>
      {ROWS.map(index => (
        <View key={index} style={styles.row}>
          <View style={styles.left}>
            <SkeletonPlaceholder
              backgroundColor="#E2E8F0"
              highlightColor="#F8FAFC"
              speed={1300}
              borderRadius={12}>
              <SkeletonPlaceholder.Item width={40} height={40} borderRadius={12} />
            </SkeletonPlaceholder>
            <View style={styles.nameBlock}>
              <SkeletonPlaceholder
                backgroundColor="#E2E8F0"
                highlightColor="#F8FAFC"
                speed={1300}
                borderRadius={6}>
                <SkeletonPlaceholder.Item width={110} height={14} borderRadius={6} />
              </SkeletonPlaceholder>
              <View style={styles.nameGap} />
              <SkeletonPlaceholder
                backgroundColor="#E2E8F0"
                highlightColor="#F8FAFC"
                speed={1300}
                borderRadius={5}>
                <SkeletonPlaceholder.Item width={48} height={12} borderRadius={5} />
              </SkeletonPlaceholder>
            </View>
          </View>
          <NumberSkeletonGroup style={styles.right}>
            <NumberSkeleton size="medium" width={84} />
            <NumberSkeleton size="small" width={56} style={styles.priceGap} />
          </NumberSkeletonGroup>
        </View>
      ))}
    </View>
  );
};

export default memo(MarketListSkeleton);

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 12,
    paddingTop: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  nameBlock: {
    marginStart: 12,
    flex: 1,
  },
  nameGap: {
    height: 6,
  },
  right: {
    alignItems: 'flex-end',
    marginStart: 12,
  },
  priceGap: {
    marginTop: 6,
  },
});
