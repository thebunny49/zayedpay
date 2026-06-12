import React, {useEffect, useState, useContext} from 'react';
import {Text, View, StyleSheet, ScrollView, BackHandler, Pressable} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import {Colors} from '../../../../Global/Theme/Colors';
import {useDispatch} from 'react-redux';
import {addSeedData} from '../../../../Redux/Actions/seedDataAction';
import {useFocusEffect} from '@react-navigation/native';
import Toast from 'react-native-simple-toast';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import {generatePhrase} from '../../../../BlockChainActions/Wallet';
import isEmpty from '../../../../Global/Helper/isEmpty';
import RNScreenshotPrevent, {
  addListener,
} from 'react-native-screenshot-prevent';
import themeContext from '../../../../Global/Theme/themeContext';
import {useTranslation} from 'react-i18next';
import {useDirection} from '../../../../localization/DirectionProvider';

const CopyPharse2 = props => {
  const dispatch = useDispatch();
  const {t} = useTranslation();
  const {isRtl} = useDirection();
  const setSeedDataRedux = item => dispatch(addSeedData(item));
  const theme = useContext(themeContext);
  const [copyVal, seedCopyFunc] = useState('');
  const [seedListArr, seedListArrFunc] = useState([]);
  const [seedList, seedListArray] = useState([]);
  const [disabled, pressButton] = useState(false);
  const [isPhraseHidden, setIsPhraseHidden] = useState(false);
  const [showRevealPrompt, setShowRevealPrompt] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isChecked, setChecked] = useState(false);
  const routes = props.navigation.getState()?.routes;
  const prevRoute = routes[routes.length - 2];

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        if (prevRoute?.name != 'CreateWallet') {
          props.navigation.navigate('CreateWallet2');
          return true;
        } else {
          props.navigation.navigate('CreateWallet');
          return true;
        }
      };
      // Add Event Listener for hardwareBackPress
      BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => {
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, []),
  );

  useEffect(() => {
    seedCreation();
  }, []);

  useEffect(() => {
    RNScreenshotPrevent.enabled(true);
    const subscription = addListener(() => {
      Toast.show(t('walletCreate.copyPhrase.screenshotBlocked'));
    });

    return () => {
      subscription.remove();
      RNScreenshotPrevent.disableSecureView();
    };
  }, []);

  const copyToClipboard = () => {
    Clipboard.setString(copyVal);
    setCopied(true);
    Toast.show(t('walletCreate.copyPhrase.phraseCopied'));
    setTimeout(() => setCopied(false), 1200);
  };

  const seedCreation = async () => {
    const {phrase, status} = await generatePhrase();
    if (status && !isEmpty(phrase)) {
      seedCopyFunc(phrase);
      const seedListArr = phrase?.split(' ');
      seedListArrFunc(seedListArr);
      const tempList = seedListArr.map((str, index) => ({
        value: str,
        id: index + 1,
        checked: false,
      }));
      seedListArray(tempList);
      Clipboard.setString(phrase);
    } else {
      console.log('seed generate err');
    }
  };
  const seedWords =
    seedList.length > 0
      ? seedList
      : seedListArr.map((str, index) => ({value: str, id: index + 1}));

  const navigateNext = () => {
    if (!isChecked || seedList.length === 0) {
      return;
    }
    setSeedDataRedux(seedList);
    props.navigation.navigate('ValidatePhrase', {phrase: copyVal});
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.backWrap}>
          <Icon
            type={AppIcons.EvilIcons}
            name={isRtl ? 'chevron-right' : 'chevron-left'}
            size={32}
            color={'#111827'}
            onPress={() => {
              if (disabled == false) {
                pressButton(true);
                setTimeout(() => {
                  pressButton(false);
                }, 1500);

                if (prevRoute.name != 'CreateWallet') {
                  props.navigation.navigate('CreateWallet2');
                } else {
                  props.navigation.navigate('CreateWallet');
                }
              }
            }}
          />
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.lockCircle}>
          <Icon type={AppIcons.Feather} name={'lock'} size={22} color={'#111827'} />
        </View>

        <Text style={styles.title}>{t('walletCreate.copyPhrase.title')}</Text>
        <Text style={styles.helper}>
          {t('walletCreate.copyPhrase.helper')}
        </Text>

        <View style={styles.warning}>
          <View style={styles.warningHeader}>
            <Icon type={AppIcons.Feather} name={'alert-triangle'} size={14} color={'#E11D48'} />
            <Text style={styles.warningTitle}>
              {t('walletCreate.copyPhrase.warningTitle')}
            </Text>
          </View>
          <Text style={styles.warningText}>
            {t('walletCreate.copyPhrase.warningText')}
          </Text>
        </View>

        <View style={styles.seedCard}>
          <View style={styles.grid}>
            {seedWords.map(word => (
              <View key={`${word.id}-${word.value}`} style={styles.wordChip}>
                <Text style={styles.word}>
                  {word.id}. {isPhraseHidden ? '****' : word.value}
                </Text>
              </View>
            ))}
          </View>

          {showRevealPrompt && (
            <View style={styles.revealOverlay}>
              <View style={styles.revealCard}>
                <Text style={styles.revealIcon}>⛨</Text>
                <Text style={styles.revealTitle}>
                  {t('walletCreate.copyPhrase.revealTitle')}
                </Text>
                <Text style={styles.revealDesc}>
                  {t('walletCreate.copyPhrase.revealDesc')}
                </Text>
                <Pressable style={styles.revealBtn} onPress={() => setShowRevealPrompt(false)}>
                  <Text style={styles.revealBtnText}>
                    {t('walletCreate.copyPhrase.revealButton')}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>

        <Pressable
          style={styles.hideRow}
          disabled={showRevealPrompt}
          onPress={() => setIsPhraseHidden(prev => !prev)}>
          <Icon type={AppIcons.Feather} name={'eye-off'} size={14} color={'#7B8190'} />
          <Text style={styles.hideText}>
            {isPhraseHidden
              ? t('walletCreate.copyPhrase.showPhrase')
              : t('walletCreate.copyPhrase.hidePhrase')}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.copyButton, showRevealPrompt && styles.disabledBlock]}
          disabled={showRevealPrompt}
          onPress={copyToClipboard}>
          <View style={styles.copyContent}>
            <Icon type={AppIcons.Feather} name={'copy'} size={14} color={'#111827'} />
            <Text style={styles.copyText}>
              {t('walletCreate.copyPhrase.copyToClipboard')}
            </Text>
          </View>
        </Pressable>
        {copied && (
          <Text style={styles.copiedText}>
            {t('walletCreate.copyPhrase.copiedAllPhrases')}
          </Text>
        )}

        <Pressable
          style={[styles.checkboxRow, showRevealPrompt && styles.disabledBlock]}
          disabled={showRevealPrompt}
          onPress={() => setChecked(prev => !prev)}>
          <View style={[styles.checkbox, isChecked && styles.checkboxActive]}>
            {isChecked ? <Text style={styles.checkboxTick}>✓</Text> : null}
          </View>
          <View style={styles.checkboxTextWrap}>
            <Text style={styles.checkTitle}>
              {t('walletCreate.copyPhrase.confirmTitle')}
            </Text>
            <Text style={styles.checkDesc}>
              {t('walletCreate.copyPhrase.confirmDesc')}
            </Text>
          </View>
        </Pressable>
      </ScrollView>

      <View style={styles.bottomWrap}>
        <Pressable
          style={[styles.primaryBtn, (!isChecked || !copyVal) && styles.disabledPrimaryButton]}
          disabled={!isChecked || !copyVal}
          onPress={navigateNext}>
          <Text style={styles.primaryBtnText}>
            {t('walletCreate.copyPhrase.primaryButton')}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};
export default CopyPharse2;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F4F4F6'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 6,
  },
  backWrap: {width: 28},
  headerSpacer: {flex: 1},
  content: {paddingHorizontal: 16, paddingBottom: 24},
  lockCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#E6E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 6,
  },
  title: {
    marginTop: 16,
    fontSize: 24,
    lineHeight: 34,
    color: '#111827',
    fontFamily: Fonts.Bold,
    textAlign: 'center',
  },
  helper: {
    color: '#7B8190',
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
    fontFamily: Fonts.Medium,
  },
  warning: {
    backgroundColor: '#FBEAEC',
    borderColor: '#FDA4AF',
    borderWidth: 1.2,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 30,
  },
  warningHeader: {flexDirection: 'row', alignItems: 'center', marginBottom: 4},
  warningTitle: {color: '#E11D48', fontFamily: Fonts.Bold, marginLeft: 8, fontSize: 16},
  warningText: {color: '#E11D48', fontSize: 13, fontFamily: Fonts.Medium},
  seedCard: {backgroundColor: '#ECECEE', borderRadius: 18, padding: 12},
  revealOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(244, 245, 247, 0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 18,
  },
  revealCard: {
    width: '94%',
    backgroundColor: 'rgba(244, 245, 247, 0.95)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D7DBE2',
    paddingHorizontal: 18,
    paddingVertical: 20,
    
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 2},
    elevation: 3,
  },
  revealIcon: {
    fontSize: 34,
    textAlign: 'center',
    marginBottom: 8,
    color: '#111827',
    fontFamily: Fonts.Bold,
  },
  revealTitle: {
    textAlign: 'center',
    fontSize: 20,
    color: '#111827',
    fontFamily: Fonts.Bold,
    marginBottom: 8,
  },
  revealDesc: {
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 21,
    color: '#6B7280',
    marginBottom: 14,
    paddingHorizontal: 6,
    fontFamily: Fonts.Medium,
  },
  revealBtn: {
    height: 40,
    borderRadius: 8,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0459BA',
  },
  revealBtnText: {fontSize: 16, fontFamily: Fonts.Bold, color: '#FFFFFF'},
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  wordChip: {
    width: '31.5%',
    borderWidth: 1,
    borderColor: '#DBDEE5',
    borderRadius: 11,
    paddingVertical: 9,
    paddingHorizontal: 5,
    marginBottom: 8,
    backgroundColor: '#F5F5F6',
  },
  word: {
    fontSize: 14,
    color: '#111827',
    textAlign: 'center',
    fontFamily: Fonts.Medium,
  },
  hideRow: {
    marginTop: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  hideText: {color: '#7B8190', fontSize: 16, fontFamily: Fonts.Medium, marginLeft: 6},
  copyButton: {
    marginBottom: 12,
    borderWidth: 1.2,
    borderColor: '#D6D9E0',
    borderRadius: 10,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F6F7F9',
  },
  copyContent: {flexDirection: 'row', alignItems: 'center'},
  copyText: {color: '#111827', fontSize: 16, fontFamily: Fonts.Bold, marginLeft: 8},
  disabledBlock: {opacity: 0.5},
  copiedText: {
    marginBottom: 12,
    textAlign: 'center',
    color: '#2563EB',
    fontSize: 13,
    fontFamily: Fonts.Bold,
  },
  checkboxRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    marginRight: 10,
    marginTop: 2,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: {
    backgroundColor: '#0133A0',
    borderColor: '#0133A0',
  },
  checkboxTick: {color: '#FFFFFF', fontSize: 11, lineHeight: 12},
  checkboxTextWrap: {flex: 1},
  checkTitle: {color: '#111827', fontSize: 16, fontFamily: Fonts.Bold},
  checkDesc: {marginTop: 2, color: '#7B8190', fontSize: 14, lineHeight: 20, fontFamily: Fonts.Medium},
  bottomWrap: {
    paddingHorizontal: 18,
    paddingBottom: 20,
    paddingTop: 6,
    backgroundColor: '#F4F4F6',
  },
  primaryBtn: {
    height: 54,
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0459BA',
  },
  primaryBtnText: {color: '#FFFFFF', fontFamily: Fonts.Bold, fontSize: 20},
  disabledPrimaryButton: {opacity: 0.55},
});
