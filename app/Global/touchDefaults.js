'use strict';

/**
 * RN TouchableOpacity defaults to activeOpacity 0.2, which dims entire cards on press.
 * Import once at app startup so any screen without an explicit opacity stays subtle.
 */
import {TouchableOpacity} from 'react-native';
import {TOUCH_ACTIVE_OPACITY} from './Components/AppTouchable';

TouchableOpacity.defaultProps = {
  ...(TouchableOpacity.defaultProps || {}),
  activeOpacity: TOUCH_ACTIVE_OPACITY,
};
