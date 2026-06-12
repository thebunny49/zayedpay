import {I18nManager} from 'react-native';
import {RTL_LANGUAGES} from './i18n';

/**
 * Fresh-start baseline:
 * Keep app layout LTR for all languages until RTL rollout is rebuilt.
 */
const ENABLE_RTL_LAYOUT = false;

/** Whether the given language code should use RTL layout. */
export const languageIsRtl = language =>
  ENABLE_RTL_LAYOUT &&
  RTL_LANGUAGES.some(code => String(language || '').startsWith(code));

/** Native I18nManager matches what the active language requires. */
export const isNativeLayoutSynced = language =>
  I18nManager.isRTL === languageIsRtl(language);

/**
 * Apply I18nManager RTL flag. Returns true when a full app restart is required
 * for native layout to match (forceRTL does not update isRTL until reload).
 */
export const applyLayoutDirection = language => {
  const shouldBeRtl = languageIsRtl(language);
  const isCurrentlyRtl = I18nManager.isRTL;

  I18nManager.allowRTL(shouldBeRtl);
  I18nManager.swapLeftAndRightInRTL(shouldBeRtl);

  if (isCurrentlyRtl !== shouldBeRtl) {
    I18nManager.forceRTL(shouldBeRtl);
    return true;
  }

  return false;
};

/** True when JS must restart so native RTL catches up with language. */
export const needsLayoutRestart = language =>
  !isNativeLayoutSynced(language);
