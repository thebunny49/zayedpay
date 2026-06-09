import React, {useContext, useEffect, useState} from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Modal from 'react-native-modal';
import Toast from 'react-native-simple-toast';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {useTranslation} from 'react-i18next';
import themeContext from '../../Global/Theme/themeContext';
import {Colors} from '../../Global/Theme/Colors';
import {Fonts} from '../../assets/Fonts/Fonts';
import AppButton from '../../Global/Components/AppButton';
import AppInput from '../../Global/Components/AppInput';
import Icon, {AppIcons} from '../../Global/Components/AppIcons';

const PRESETS = ['0.1', '0.5', '1'];

const SwapSlippageModal = ({
  visible,
  onClose,
  slippageValue,
  onApply,
}) => {
  const {t} = useTranslation();
  const theme = useContext(themeContext);
  const [customVal, setCustomVal] = useState(String(slippageValue || '0.5'));
  const [activePreset, setActivePreset] = useState(null);

  useEffect(() => {
    if (visible) {
      const str = String(slippageValue || '0.5');
      setCustomVal(str);
      const idx = PRESETS.indexOf(str);
      setActivePreset(idx >= 0 ? idx : null);
    }
  }, [visible, slippageValue]);

  const applyPreset = val => {
    setCustomVal(val);
    const idx = PRESETS.indexOf(val);
    setActivePreset(idx);
  };

  const handleSubmit = () => {
    const num = parseFloat(customVal);
    if (!num || num <= 0 || num > 49) {
      Toast.show(t('swapScreen.slippageMaxHint'));
      return;
    }
    onApply(num);
    onClose();
  };

  return (
    <Modal
      isVisible={visible}
      animationIn="bounce"
      animationInTiming={600}
      animationOutTiming={500}
      onBackdropPress={onClose}
      onRequestClose={onClose}>
      <View
        style={[styles.box, {backgroundColor: theme.background}]}>
        <KeyboardAwareScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={[styles.title, {color: theme.text}]}>
              {t('swapScreen.settings')}
            </Text>
            <Icon
              type={AppIcons.FontAwesome}
              name="close"
              color={theme.text}
              size={22}
              onPress={onClose}
            />
          </View>

          <Text style={[styles.label, {color: theme.text}]}>
            {t('swapScreen.slippageTolerance')}
          </Text>

          <View style={styles.presetRow}>
            {PRESETS.map((p, idx) => (
              <TouchableOpacity
                key={p}
                onPress={() => applyPreset(p)}
                style={[
                  styles.presetBtn,
                  activePreset === idx && styles.presetBtnActive,
                ]}>
                <Text
                  style={[
                    styles.presetText,
                    activePreset === idx && styles.presetTextActive,
                  ]}>
                  {p}%
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <AppInput
            width="100%"
            backgroundColor={theme.background}
            keyboardType="decimal-pad"
            fontColor={theme.text}
            fontSize={12}
            placeholder="0.00"
            placeholderTextColor={Colors.GREY}
            borderWidth={1}
            borderColor={Colors.LIGHTGREY}
            borderRadius={8}
            height={45}
            alignSelf="center"
            value={customVal}
            onChangeText={text => {
              if (text === '' || parseFloat(text) <= 49) {
                setCustomVal(text);
                setActivePreset(null);
              } else {
                Toast.show(t('swapScreen.slippageMaxHint'));
              }
            }}
          />

          <AppButton
            onPress={handleSubmit}
            width="100%"
            height={45}
            borderRadius={25}
            marginTop={20}
            alignSelf="center"
            fontSize={14}
            backgroundColor={theme.primary}
            fontColor={Colors.WHITE}
            fontWeight="bold"
            value={t('swapScreen.submit')}
          />
        </KeyboardAwareScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  box: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontFamily: Fonts.Bold,
  },
  label: {
    fontSize: 14,
    fontFamily: Fonts.semiBold,
    marginBottom: 10,
  },
  presetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  presetBtn: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.CARDCOLOR,
    alignItems: 'center',
  },
  presetBtnActive: {
    backgroundColor: Colors.PRIMARY,
  },
  presetText: {
    fontSize: 12,
    fontFamily: Fonts.semiBold,
    color: Colors.PRIMARY,
  },
  presetTextActive: {
    color: Colors.WHITE,
  },
});

export default SwapSlippageModal;
