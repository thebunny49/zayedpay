import React, {useState} from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {useTranslation} from 'react-i18next';
import {Colors} from '../Global/Theme/Colors';
import {Fonts} from '../assets/Fonts/Fonts';
import {setAppLanguage} from './i18n';
import {useDirection} from './DirectionProvider';
import {AppRow} from './primitives';
import {restartAppForLayoutChange} from './restartAppForLayout';
import LayoutRestartModal from './LayoutRestartModal';

const LanguageSwitcher = ({containerStyle, compact = false}) => {
  const {i18n, t} = useTranslation();
  const {isRtl} = useDirection();
  const [restartModalVisible, setRestartModalVisible] = useState(false);
  const currentLanguage = i18n.resolvedLanguage?.startsWith('ar') ? 'ar' : 'en';

  const onLanguagePress = async language => {
    if (language === currentLanguage) {
      return;
    }
    const {rtlChanged} = await setAppLanguage(language);
    if (rtlChanged) {
      setRestartModalVisible(true);
    }
  };

  const onContinueRestart = () => {
    restartAppForLayoutChange(t);
  };

  return (
    <View
      style={[
        styles.wrapper,
        compact && styles.compactWrapper,
        isRtl && styles.wrapperRtl,
        containerStyle,
      ]}>
      <LayoutRestartModal visible={restartModalVisible} onContinue={onContinueRestart} />
      {/* <Text style={[styles.label, compact && styles.compactLabel]}>{t('common.language')}</Text> */}
      <AppRow style={styles.selectorWrap}>
        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.optionButton, currentLanguage === 'en' && styles.optionButtonActive]}
          onPress={() => onLanguagePress('en')}>
          <Text style={[styles.optionText, currentLanguage === 'en' && styles.optionTextActive]}>
            {t('common.english')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.optionButton, currentLanguage === 'ar' && styles.optionButtonActive]}
          onPress={() => onLanguagePress('ar')}>
          <Text style={[styles.optionText, currentLanguage === 'ar' && styles.optionTextActive]}>
            {t('common.arabic')}
          </Text>
        </TouchableOpacity>
      </AppRow>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  wrapperRtl: {
    alignItems: 'center',
  },
  compactWrapper: {
    alignItems: 'flex-start',
  },
  label: {
    fontFamily: Fonts.Medium,
    color: Colors.GREY,
    fontSize: 12,
    marginBottom: 8,
  },
  compactLabel: {
    fontSize: 11,
    marginBottom: 6,
  },
  selectorWrap: {
    backgroundColor: '#E6EEF9',
    borderRadius: 12,
    padding: 3,
  },
  optionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  optionButtonActive: {
    backgroundColor: Colors.PRIMARY,
  },
  optionText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.PRIMARY,
  },
  optionTextActive: {
    color: Colors.WHITE,
  },
});

export default LanguageSwitcher;
