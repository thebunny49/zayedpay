import React, {useContext, useState, useEffect, useCallback} from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {ReactNativeBiometricsLegacy} from 'react-native-biometrics';
import {Fonts} from '../../../assets/Fonts/Fonts';
import themeContext from '../../../Global/Theme/themeContext';
import {Colors} from '../../../Global/Theme/Colors';
import AppMainHeader from '../../../Global/Components/AppMainHeader';
import Icon, {AppIcons} from '../../../Global/Components/AppIcons';
import {useDispatch, useSelector} from 'react-redux';
import {setBiometric} from '../../../Redux/Actions/walletDetailsAction';
import Toast from 'react-native-simple-toast';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../localization/DirectionProvider';
import LinearGradient from 'react-native-linear-gradient';
import SettingsSection from '../../Settings/Components/SettingsSection';
import SecurityOptionRow from '../Components/SecurityOptionRow';

const ICON_BACKGROUNDS = {
  passcode: '#FEF3C7',
  biometric: '#DBEAFE',
};

const SecurityHome = props => {
  const theme = useContext(themeContext);
  const {t} = useTranslation();
  const {textAlign, writingDirection, isRtl, rowDirection} = useDirection();
  const dispatch = useDispatch();
  const isDark = theme.theme === 'dark';

  const [passcodeStatus, setPasscodeStatus] = useState(false);
  const [biometricStatus, setBiometricStatus] = useState(false);
  const [isBiometricAvailable, setIsBiometricAvailable] = useState(false);

  const biometricStatusRedux = useSelector(
    state => state.biometricReducer.biometricStatus,
  );
  const passcodeStatusRedux = useSelector(
    state => state.passcodeReducer.passcode,
  );

  useEffect(() => {
    ReactNativeBiometricsLegacy.isSensorAvailable().then(resultObject => {
      const {available, biometryType} = resultObject;
      const supported =
        available &&
        (biometryType === ReactNativeBiometricsLegacy.TouchID ||
          biometryType === ReactNativeBiometricsLegacy.FaceID ||
          biometryType === 'Biometrics');
      setIsBiometricAvailable(supported);
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      setBiometricStatus(biometricStatusRedux);
      setPasscodeStatus(Boolean(passcodeStatusRedux?.length));
    }, [biometricStatusRedux, passcodeStatusRedux]),
  );

  const saveBiometricStatus = value => {
    dispatch(setBiometric(value));
    Toast.showWithGravity(
      value
        ? t('security.biometricEnabled')
        : t('security.biometricDisabled'),
      Toast.LONG,
      Toast.CENTER,
    );
  };

  const onPasscodeToggle = value => {
    setPasscodeStatus(value);
    if (value) {
      props.navigation.navigate('SetPasscodeAfterCreate');
    } else {
      props.navigation.navigate('DisablePasscodeAfterCreate');
    }
  };

  const screenBg = isDark ? theme.background : '#F5F7FA';
  const cardBg = isDark ? theme.PrimaryCardColor : '#FFFFFF';
  const sectionTitleColor = isDark ? theme.greenText : '#64748B';
  const sectionBorderColor = isDark ? '#1F2937' : '#E5E7EB';

  return (
    <View style={[styles.screen, {backgroundColor: screenBg}]}>
      <AppMainHeader name={t('security.title')} leftImage={'backMain'} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <LinearGradient
          colors={['#0133A0', '#0459BA', '#0774CC']}
          start={{x: 0, y: 0.5}}
          end={{x: 1, y: 0.5}}
          style={[styles.hero, {flexDirection: rowDirection}]}>
          <View style={styles.heroIconWrap}>
            <Icon
              type={AppIcons.FontAwesome5}
              name="shield-alt"
              color="#FFFFFF"
              size={22}
            />
          </View>
          <View style={styles.heroText}>
            <Text style={[styles.heroTitle, {textAlign}]}>
              {t('security.heroTitle')}
            </Text>
            <Text style={[styles.heroSubtitle, {textAlign, writingDirection}]}>
              {t('security.securityIntro')}
            </Text>
          </View>
        </LinearGradient>

        <SettingsSection
          title={t('security.authenticationSection')}
          textAlign={textAlign}
          writingDirection={writingDirection}
          titleColor={sectionTitleColor}
          cardColor={cardBg}
          borderColor={sectionBorderColor}
          style={styles.section}>
          <SecurityOptionRow
            isRtl={isRtl}
            theme={theme}
            title={t('security.passcode')}
            subtitle={t('security.passcodeDescription')}
            iconType={AppIcons.FontAwesome5}
            iconName="lock"
            iconBg={ICON_BACKGROUNDS.passcode}
            iconColor="#B45309"
            isOn={passcodeStatus}
            onToggle={onPasscodeToggle}
            inGroup
            isLast={!isBiometricAvailable}
          />
          {isBiometricAvailable ? (
            <SecurityOptionRow
              isRtl={isRtl}
              theme={theme}
              title={t('security.fingerprint')}
              subtitle={t('security.fingerprintDescription')}
              iconType={AppIcons.Entypo}
              iconName="fingerprint"
              iconBg={ICON_BACKGROUNDS.biometric}
              iconColor={Colors.PRIMARY}
              isOn={biometricStatus}
              onToggle={value => {
                setBiometricStatus(value);
                saveBiometricStatus(value);
              }}
              inGroup
              isLast
            />
          ) : (
            <View style={styles.unavailableWrap}>
              <Text
                style={[
                  styles.unavailableText,
                  {textAlign, writingDirection, color: sectionTitleColor},
                ]}>
                {t('security.biometricUnavailable')}
              </Text>
            </View>
          )}
        </SettingsSection>
      </ScrollView>
    </View>
  );
};

export default SecurityHome;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  hero: {
    marginTop: 12,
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
  section: {
    marginTop: 20,
  },
  unavailableWrap: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  unavailableText: {
    fontFamily: Fonts.Medium,
    fontSize: 12,
    lineHeight: 17,
  },
});
