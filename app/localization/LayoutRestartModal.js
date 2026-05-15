import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import {Colors} from '../Global/Theme/Colors';
import {Fonts} from '../assets/Fonts/Fonts';
import {useDirection} from './DirectionProvider';

/**
 * Full-screen confirmation before JS restart (RTL / native layout sync).
 * Feels closer to polished consumer apps than a system Alert.
 */
const LayoutRestartModal = ({visible, onContinue}) => {
  const {t} = useTranslation();
  const {isRtl} = useDirection();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => {}}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <ActivityIndicator size="large" color={Colors.PRIMARY} style={styles.spinner} />
          <Text style={[styles.title, isRtl && styles.textRtl]}>{t('common.layoutApplyTitle')}</Text>
          <Text style={[styles.subtitle, isRtl && styles.textRtl]}>
            {t('common.layoutApplySubtitle')}
          </Text>
          <TouchableOpacity style={styles.button} activeOpacity={0.85} onPress={onContinue}>
            <Text style={styles.buttonLabel}>{t('common.continueLabel')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(7, 15, 38, 0.55)',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  card: {
    backgroundColor: Colors.WHITE,
    borderRadius: 16,
    paddingVertical: 28,
    paddingHorizontal: 22,
  },
  spinner: {
    marginBottom: 16,
  },
  title: {
    fontFamily: Fonts.semiBold,
    fontSize: 18,
    color: Colors.BLACK,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontFamily: Fonts.Medium,
    fontSize: 14,
    color: Colors.GREY,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 22,
  },
  textRtl: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  button: {
    backgroundColor: Colors.PRIMARY,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 16,
    color: Colors.WHITE,
  },
});

export default LayoutRestartModal;
