import React, {useContext, useState} from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import LinearGradient from 'react-native-linear-gradient';
import {useTranslation} from 'react-i18next';
import themeContext from '../../../Global/Theme/themeContext';
import {Colors} from '../../../Global/Theme/Colors';
import {Fonts} from '../../../assets/Fonts/Fonts';
import AppMainHeader from '../../../Global/Components/AppMainHeader';
import AppButton from '../../../Global/Components/AppButton';
import AppLoader from '../../../Global/Components/AppLoader';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import isEmpty from '../../../Global/Helper/isEmpty';
import Toast from 'react-native-simple-toast';
import {QueryFormApi} from '../../../api/Actions';
import {useDirection} from '../../../localization/DirectionProvider';

const EMAIL_REGEX = /\S+@\S+\.\S+/;

const SupportTicket = () => {
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {textAlign, writingDirection, rowDirection} = useDirection();
  const insets = useSafeAreaInsets();
  const isDark = theme.theme === 'dark';

  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [query, setQuery] = useState('');
  const [loader, setLoader] = useState(false);

  const screenBg = isDark ? theme.background : '#F5F7FA';
  const cardBg = isDark ? theme.PrimaryCardColor : '#FFFFFF';
  const borderColor = isDark ? '#374151' : '#E2E8F0';
  const labelColor = isDark ? theme.text : '#111827';
  const placeholderColor = isDark ? '#9CA3AF' : '#94A3B8';
  const inputBg = isDark ? theme.background : '#F8FAFC';

  const clearState = () => {
    setEmail('');
    setAddress('');
    setQuery('');
  };

  const queryFormCall = async () => {
    if (isEmpty(email)) {
      Toast.showWithGravity(t('support.enterEmail'), Toast.LONG, Toast.CENTER);
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      Toast.showWithGravity(t('support.invalidEmail'), Toast.LONG, Toast.CENTER);
      return;
    }
    if (isEmpty(address)) {
      Toast.showWithGravity(t('support.enterWallet'), Toast.LONG, Toast.CENTER);
      return;
    }
    if (isEmpty(query)) {
      Toast.showWithGravity(t('support.enterMessage'), Toast.LONG, Toast.CENTER);
      return;
    }

    try {
      const params = {
        email,
        address,
        message: query,
      };
      setLoader(true);
      const {status, msg} = await QueryFormApi(params);
      setLoader(false);

      if (status) {
        if (msg === 'INvalid Address') {
          Alert.alert(t('support.invalidAddressTitle'), address, [
            {
              text: t('common.ok'),
              onPress: () => setAddress(''),
            },
          ]);
        } else {
          Toast.showWithGravity(t('support.success'), Toast.LONG, Toast.CENTER);
          clearState();
        }
      }
    } catch (e) {
      console.log(e, 'err on QueryFormCall');
      Toast.showWithGravity(
        t('support.submitError'),
        Toast.LONG,
        Toast.CENTER,
      );
      setLoader(false);
    }
  };

  const renderField = ({
    label,
    placeholder,
    value,
    onChangeText,
    keyboardType,
    multiline,
  }) => (
    <View style={styles.field}>
      <Text
        style={[
          styles.fieldLabel,
          {color: labelColor, textAlign, writingDirection},
        ]}>
        {label}
      </Text>
      <TextInput
        style={[
          multiline ? styles.textArea : styles.input,
          {
            backgroundColor: inputBg,
            borderColor,
            color: theme.text,
            textAlign,
            writingDirection,
          },
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={placeholderColor}
        keyboardType={keyboardType}
        autoCapitalize="none"
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        selectionColor={Colors.PRIMARY}
      />
    </View>
  );

  return (
    <View style={[styles.screen, {backgroundColor: screenBg}]}>
      <AppMainHeader name={t('support.title')} leftImage={'backMain'} />
      <AppLoader loading={loader} />

      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid
        extraScrollHeight={24}
        contentContainerStyle={[
          styles.scrollContent,
          {paddingBottom: insets.bottom + 24},
        ]}>
        <LinearGradient
          colors={['#0133A0', '#0459BA', '#0774CC']}
          start={{x: 0, y: 0.5}}
          end={{x: 1, y: 0.5}}
          style={[styles.hero, {flexDirection: rowDirection}]}>
          <View style={styles.heroIconWrap}>
            <Icon
              type={AppIcons.Feather}
              name="message-circle"
              color="#FFFFFF"
              size={22}
            />
          </View>
          <View style={styles.heroText}>
            <Text style={[styles.heroTitle, {textAlign}]}>
              {t('support.heroTitle')}
            </Text>
            <Text
              style={[styles.heroSubtitle, {textAlign, writingDirection}]}>
              {t('support.heroSubtitle')}
            </Text>
          </View>
        </LinearGradient>

        <View
          style={[
            styles.formCard,
            {backgroundColor: cardBg, borderColor},
          ]}>
          {renderField({
            label: t('support.emailLabel'),
            placeholder: t('support.emailPlaceholder'),
            value: email,
            onChangeText: setEmail,
            keyboardType: 'email-address',
          })}
          {renderField({
            label: t('support.walletLabel'),
            placeholder: t('support.walletPlaceholder'),
            value: address,
            onChangeText: setAddress,
          })}
          {renderField({
            label: t('support.messageLabel'),
            placeholder: t('support.messagePlaceholder'),
            value: query,
            onChangeText: setQuery,
            multiline: true,
          })}

          <AppButton
            width={'100%'}
            height={48}
            borderRadius={12}
            marginTop={8}
            backgroundColor={Colors.PRIMARY}
            fontSize={15}
            fontColor={Colors.WHITE}
            fontWeight={'bold'}
            value={t('support.submit')}
            onPress={queryFormCall}
          />
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
};

export default SupportTicket;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  hero: {
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 18,
    alignItems: 'center',
    overflow: 'hidden',
  },
  heroIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginEnd: 14,
  },
  heroText: {
    flex: 1,
    minWidth: 0,
  },
  heroTitle: {
    fontFamily: Fonts.Bold,
    fontSize: 17,
    color: '#FFFFFF',
  },
  heroSubtitle: {
    marginTop: 6,
    fontFamily: Fonts.Medium,
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(255,255,255,0.88)',
  },
  formCard: {
    marginTop: 20,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 16,
  },
  field: {
    marginBottom: 14,
  },
  fieldLabel: {
    marginBottom: 6,
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    lineHeight: 16,
    includeFontPadding: false,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontFamily: Fonts.Medium,
    fontSize: 14,
    includeFontPadding: false,
  },
  textArea: {
    minHeight: 120,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 12,
    fontFamily: Fonts.Medium,
    fontSize: 14,
    includeFontPadding: false,
  },
});
