import React from 'react';
import {Text} from 'react-native';
import {useDirection} from '../DirectionProvider';

/** Default body alignment follows app language (Arabic = RTL). */
export const AppText = ({style, ...props}) => {
  const {textAlign, writingDirection} = useDirection();
  return (
    <Text
      style={[
        {
          textAlign,
          writingDirection,
        },
        style,
      ]}
      {...props}
    />
  );
};
