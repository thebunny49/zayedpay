import React, {memo} from 'react';
import {View, StyleSheet} from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import NumberSkeleton, {
  NumberSkeletonGroup,
} from '../../../Global/Components/NumberSkeleton';

const ROWS = [0, 1, 2, 3, 4, 5, 6];

const MarketListSkeleton = () => {
  return (
    <View style={styles.wrap}>
      <SkeletonPlaceholder
        backgroundColor="#E2E8F0"
        highlightColor="#F8FAFC"
        speed={1300}
        borderRadius={16}>
        <SkeletonPlaceholder.Item
          width="100%"
          height={88}
          borderRadius={16}
          marginHorizontal={16}
        />
      </SkeletonPlaceholder>

      {ROWS.map(index => (
        <View key={index} style={styles.row}>
          <View style={styles.left}>
            <SkeletonPlaceholder
              backgroundColor="#E2E8F0"
              highlightColor="#F8FAFC"
              speed={1300}
              borderRadius={18}>
              <SkeletonPlaceholder.Item width={36} height={36} borderRadius={18} />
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
            <NumberSkeleton size="medium" width={72} />
            <NumberSkeleton size="small" width={52} style={styles.priceGap} />
          </NumberSkeletonGroup>
        </View>
      ))}
    </View>
  );
};

export default memo(MarketListSkeleton);

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    paddingTop: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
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
