import React from 'react';
import {View} from 'react-native';
import {useDirection} from '../DirectionProvider';

/** Horizontal row: mirrors for Arabic without double-flip when native RTL is on. */
export const AppRow = ({style, ...props}) => {
  const {rowDirection} = useDirection();
  return (
    <View style={[{flexDirection: rowDirection}, style]} {...props} />
  );
};
