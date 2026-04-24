import React, {useContext} from 'react';
import {View} from 'react-native';
import themeContext from '../../../Global/Theme/themeContext';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

const WalletHistorySkletonLoader = () => {
  const theme = useContext(themeContext);
  const skeletonArr = [0, 1, 2, 3];
  return (
    <View
      style={{
        width: '100%',

        marginTop: 10,
        borderRadius: 10,
      }}>
      {skeletonArr?.map((item, index) => {
        return (
          <View
            style={{
              marginTop: 10,
              backgroundColor: theme.cardBackground,
              padding: 10,
            }}>
            <SkeletonPlaceholder
              key={index}
              backgroundColor={theme.PrimaryCardColor}
              enabled={true}
              speed={600}
              highlightColor={theme.primary}>
              <SkeletonPlaceholder.Item>
                <SkeletonPlaceholder.Item
                  flexDirection="row"
                  alignItems="center">
                  <SkeletonPlaceholder.Item
                    height={15}
                    width={'40%'}
                    borderRadius={10}
                  />
                  <SkeletonPlaceholder.Item width={'100%'}>
                    <SkeletonPlaceholder.Item
                      height={15}
                      width={'40%'}
                      borderRadius={10}
                      marginHorizontal={50}
                    />
                  </SkeletonPlaceholder.Item>
                </SkeletonPlaceholder.Item>
                <SkeletonPlaceholder.Item marginTop={12} />
                <SkeletonPlaceholder.Item
                  flexDirection="row"
                  alignItems="center"
                  backgroundColor={'red'}>
                  <SkeletonPlaceholder.Item
                    height={15}
                    width={'40%'}
                    borderRadius={10}
                  />

                  <SkeletonPlaceholder.Item width={'100%'}>
                    <SkeletonPlaceholder.Item
                      height={15}
                      width={'40%'}
                      borderRadius={10}
                      marginHorizontal={50}
                    />
                  </SkeletonPlaceholder.Item>
                </SkeletonPlaceholder.Item>
              </SkeletonPlaceholder.Item>
            </SkeletonPlaceholder>
          </View>
        );
      })}
    </View>
  );
};
export default WalletHistorySkletonLoader;
