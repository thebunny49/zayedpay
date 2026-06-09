import {useMemo} from 'react';
import {useNavigation} from '@react-navigation/native';

/** True when the screen is rendered inside the bottom tab navigator. */
export function useIsBottomTabScreen() {
  const navigation = useNavigation();

  return useMemo(() => {
    let nav = navigation;
    while (nav) {
      const state = nav.getState?.();
      if (state?.type === 'tab') {
        return true;
      }
      nav = nav.getParent?.();
    }
    return false;
  }, [navigation]);
}
