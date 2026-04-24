import React, {useContext} from 'react';
import {View} from 'react-native';

import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import themeContext from '../../../Global/Theme/themeContext';

const DappSkeletonLoader = props => {
  const theme = useContext(themeContext);
  const skeletonArr = [0];
  const skeletonArrs = [0, 1, 2, 3, 4];

  return (
    <View style={{width: '100%'}}>
      {skeletonArr?.map((item, index) => {
        return (
          <SkeletonPlaceholder
            key={index}
            borderRadius={1}
            backgroundColor={theme.PrimaryCardColor}
            enabled={true}
            speed={800}
            highlightColor={theme.primary}>
            <SkeletonPlaceholder.Item marginTop={10} borderRadius={10}>
              <SkeletonPlaceholder.Item height={50} />
            </SkeletonPlaceholder.Item>
          </SkeletonPlaceholder>
        );
      })}

      <View
        style={{
          width: '100%',
          backgroundColor: theme.PrimaryCardColor,
          padding: 10,
          marginTop: 10,
          borderRadius: 10,
        }}>
        {skeletonArrs?.map((item, index) => {
          return (
            <View
              style={{
                marginTop: 10,
                backgroundColor: theme.background,
                paddingVertical: 10,
                paddingHorizontal: 10,
                borderRadius: 10,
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
                    alignItems="center"
                    backgroundColor={'red'}>
                    <SkeletonPlaceholder.Item
                      height={45}
                      width={45}
                      borderRadius={25}
                    />
                    <SkeletonPlaceholder.Item width={'100%'}>
                      <SkeletonPlaceholder.Item
                        height={20}
                        width={'50%'}
                        borderRadius={10}
                        marginHorizontal={18}
                      />
                      <SkeletonPlaceholder.Item
                        height={20}
                        width={'80%'}
                        borderRadius={10}
                        marginHorizontal={18}
                        marginTop={5}
                      />
                    </SkeletonPlaceholder.Item>
                  </SkeletonPlaceholder.Item>
                </SkeletonPlaceholder.Item>
              </SkeletonPlaceholder>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default DappSkeletonLoader;
