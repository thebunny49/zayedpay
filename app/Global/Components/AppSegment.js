'use strict';
import PropTypes from 'prop-types';
import React, {useEffect} from 'react';
import {
  Animated,
  Dimensions,
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import {Fonts} from '../../assets/Fonts/Fonts';

const shadow = {
  shadowColor: '#000',
  shadowOffset: {
    width: 0,
    height: 2,
  },
  shadowOpacity: 0.23,
  shadowRadius: 2.62,
  elevation: 4,
};
const width = Dimensions.get('screen').width - 100;

const AppSegment = props => {
  const translateValue = (width - 4) / props?.tabs?.length;
  const [tabTranslate, setTabTranslate] = React.useState(new Animated.Value(0));
  const memoizedTabPressCallback = React.useCallback(index => {
    props?.onChange(index);
  }, []);

  useEffect(() => {
    Animated.spring(tabTranslate, {
      toValue: props?.currentIndex * translateValue,
      stiffness: 280,
      damping: 15,
      mass: 1,
      useNativeDriver: true,
    }).start();
  }, [props?.currentIndex]);

  return (
    <Animated.View
      style={[
        styles.segmentedControlWrapper,
        {
          backgroundColor: props?.segmentedControlBackgroundColor,
        },
        {
          paddingVertical: props?.paddingVertical,
        },
      ]}>
      <Animated.View
        style={[
          {
            ...StyleSheet.absoluteFill,
            position: 'absolute',
            width: (width - 4) / props?.tabs?.length,
            top: 0,
            marginVertical: 2,
            marginHorizontal: 2,
            backgroundColor: props?.activeSegmentBackgroundColor,
            borderRadius: 20,
            ...shadow,
          },
          {
            transform: [
              {
                translateX: tabTranslate,
              },
            ],
          },
        ]}></Animated.View>
      {props?.tabs.map((tab, index) => {
        const isCurrentIndex = props?.currentIndex === index;
        return (
          <TouchableOpacity
            key={index}
            style={[styles.textWrapper]}
            onPress={() => memoizedTabPressCallback(index)}
            activeOpacity={0.7}>
            <View style={{flexDirection: 'row', justifyContent: 'center'}}>
              <Text
                numberOfLines={1}
                style={[
                  styles.textStyles,
                  {color: props?.textColor},
                  isCurrentIndex && {color: props?.activeTextColor},
                ]}>
                {tab}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  segmentedControlWrapper: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 5,
    borderWidth: 0,
    width: width,
    marginVertical: 10,
  },
  textWrapper: {
    flex: 1,
    elevation: 9,
  },
  textStyles: {
    fontSize: 12,
    textAlign: 'center',
    left: 5,
    fontFamily: Fonts.semiBold,
  },
});

AppSegment.propTypes = {
  tabs: PropTypes.arrayOf(PropTypes.string).isRequired,
  onChange: PropTypes.func.isRequired,
  currentIndex: PropTypes.number.isRequired,
  segmentedControlBackgroundColor: PropTypes.string,
  activeSegmentBackgroundColor: PropTypes.string,
  textColor: PropTypes.string,
  activeTextColor: PropTypes.string,
  paddingVertical: PropTypes.number,
};

AppSegment.defaultProps = {
  tabs: [],
  onChange: () => {},
  currentIndex: 0,
  segmentedControlBackgroundColor: '#E5E5EA',
  activeSegmentBackgroundColor: 'white',
  textColor: 'black',
  activeTextColor: 'black',
  paddingVertical: 12,
};

export default AppSegment;
