import React, {createContext, useContext, useMemo} from 'react';
import {I18nManager} from 'react-native';
import {useTranslation} from 'react-i18next';
import {languageIsRtl, isNativeLayoutSynced} from './layoutDirection';

/**
 * Single RTL contract for all screens (use via useDirection / AppRow / AppText / DetailRow).
 *
 * - LanguageHydrationGate restarts the app when native RTL ≠ language, so production
 *   builds normally run with isLayoutSynced === true.
 * - rowDirection stays `row`; React Native mirrors rows when I18nManager.isRTL is true.
 * - row-reverse is only a fallback when native is out of sync (e.g. dev reload without restart).
 */
const DirectionContext = createContext({
  isRtl: false,
  nativeRtl: false,
  isLayoutSynced: true,
  rowDirection: 'row',
  textAlign: 'left',
  writingDirection: 'ltr',
  valueTextAlign: 'right',
  numericWritingDirection: 'ltr',
});

export const DirectionProvider = ({children}) => {
  const {i18n} = useTranslation();
  const lang = i18n.resolvedLanguage || i18n.language || '';

  const value = useMemo(() => {
    const isRtl = languageIsRtl(lang);
    const nativeRtl = I18nManager.isRTL;
    const isLayoutSynced = isNativeLayoutSynced(lang);
    const rowDirection = isLayoutSynced ? 'row' : isRtl ? 'row-reverse' : 'row';
    const textAlign = isRtl ? 'right' : 'left';
    const writingDirection = isRtl ? 'rtl' : 'ltr';
    // Fiat amounts sit on the trailing edge of the row (screen-right in LTR, inward in RTL).
    const valueTextAlign = 'right';

    return {
      isRtl,
      nativeRtl,
      isLayoutSynced,
      rowDirection,
      textAlign,
      writingDirection,
      valueTextAlign,
      numericWritingDirection: 'ltr',
    };
  }, [lang]);

  return (
    <DirectionContext.Provider value={value}>
      {children}
    </DirectionContext.Provider>
  );
};

export const useDirection = () => useContext(DirectionContext);
