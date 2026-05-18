import {Alert, DevSettings} from 'react-native';
import RNRestart from 'react-native-restart';

/**
 * Reload the app process so I18nManager RTL matches the saved language.
 * Used on cold start (hydration) and after language change.
 */
export function restartAppLayout() {
  const restart =
    (RNRestart && typeof RNRestart.restart === 'function' && RNRestart.restart) ||
    (RNRestart && typeof RNRestart.Restart === 'function' && RNRestart.Restart) ||
    null;
  if (restart) {
    restart();
    return true;
  }
  if (__DEV__ && typeof DevSettings.reload === 'function') {
    DevSettings.reload();
    return true;
  }
  return false;
}

/** User-facing restart (settings language switch) with fallback alert. */
export function restartAppForLayoutChange(t) {
  if (!restartAppLayout()) {
    Alert.alert(t('common.restartRequiredTitle'), t('common.manualRestartMessage'));
  }
}
