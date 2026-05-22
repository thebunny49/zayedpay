import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as RNLocalize from 'react-native-localize';

import en from './resources/en.json';
import ar from './resources/ar.json';
import {
  applyLayoutDirection,
  isNativeLayoutSynced,
  languageIsRtl,
  needsLayoutRestart,
} from './layoutDirection';

export const LANGUAGE_STORAGE_KEY = 'fxwallet_language';
export const RTL_LANGUAGES = ['ar'];
export const DEFAULT_LANGUAGE = 'en';

export {applyLayoutDirection, isNativeLayoutSynced, languageIsRtl, needsLayoutRestart};

const resources = {
  en: {translation: en},
  ar: {translation: ar},
};

const getDeviceLanguage = () => {
  const locale = RNLocalize.getLocales()?.[0]?.languageCode;
  if (locale && resources[locale]) {
    return locale;
  }
  return DEFAULT_LANGUAGE;
};

// Language + native RTL are applied in hydrateStoredLanguage before any UI mounts.
// Do NOT call applyLayoutDirection here — importing this file runs before AsyncStorage
// is read, and applying the device locale (often "en") would reset I18nManager after
// an Arabic restart and cause the broken layout until a JS reload.
i18n.use(initReactI18next).init({
  compatibilityJSON: 'v3',
  resources,
  lng: DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: {
    escapeValue: false,
  },
});

export const hydrateStoredLanguage = async () => {
  let language = i18n.language;
  let needsRestart = false;

  try {
    const savedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
    const nextLanguage =
      savedLanguage && resources[savedLanguage]
        ? savedLanguage
        : getDeviceLanguage();

    // Check before forceRTL — after apply, isRTL can look synced while native layout is not.
    needsRestart = needsLayoutRestart(nextLanguage);
    applyLayoutDirection(nextLanguage);

    if (nextLanguage !== i18n.language) {
      await i18n.changeLanguage(nextLanguage);
    }

    language = nextLanguage;
  } catch (error) {
    // Keep default language when storage read fails.
    needsRestart = needsLayoutRestart(language);
  }

  return {language, needsLayoutRestart: needsRestart};
};

export const setAppLanguage = async language => {
  if (!resources[language]) {
    return {rtlChanged: false, needsLayoutRestart: false, language: i18n.language};
  }

  await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);

  // Must be evaluated before forceRTL; afterward I18nManager.isRTL may not reflect native layout yet.
  const needsRestart = needsLayoutRestart(language);

  if (needsRestart) {
    // RTL ↔ LTR: persist + flag native direction, then restart. Do not call changeLanguage here —
    // that would repaint all strings while layout is still the old direction (two designs at once).
    applyLayoutDirection(language);
    return {
      rtlChanged: true,
      needsLayoutRestart: true,
      language,
    };
  }

  await i18n.changeLanguage(language);

  return {
    rtlChanged: false,
    needsLayoutRestart: false,
    language,
  };
};

export default i18n;
