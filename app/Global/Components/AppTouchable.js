'use strict';

import React from 'react';
import {Platform, Pressable, TouchableOpacity} from 'react-native';
import {Colors} from '../Theme/Colors';

/** RN default is 0.2 — causes a heavy gray wash over whole cards on press. */
export const TOUCH_ACTIVE_OPACITY = 0.96;

const ANDROID_RIPPLE = {color: 'rgba(4, 89, 186, 0)'};

/**
 * List rows / cards: subtle press on iOS, light ripple on Android (no full-card dim).
 */
const AppTouchable = ({
  activeOpacity = TOUCH_ACTIVE_OPACITY,
  disableRipple = false,
  style,
  children,
  ...rest
}) => {
  if (Platform.OS === 'android' && !disableRipple) {
    return (
      <Pressable
        android_ripple={ANDROID_RIPPLE}
        style={style}
        {...rest}>
        {children}
      </Pressable>
    );
  }

  return (
    <TouchableOpacity activeOpacity={activeOpacity} style={style} {...rest}>
      {children}
    </TouchableOpacity>
  );
};

export default AppTouchable;
