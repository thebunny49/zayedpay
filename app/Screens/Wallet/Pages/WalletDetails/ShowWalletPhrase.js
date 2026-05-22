import React, {useEffect, useState, useContext} from 'react';
import {
  Text,
  View,
  SafeAreaView,
  StyleSheet,
  ScrollView,
  BackHandler,
  Alert,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import Clipboard from '@react-native-clipboard/clipboard';
import {Colors} from '../../../../Global/Theme/Colors';
import {useSelector} from 'react-redux';
import {useFocusEffect} from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';
import Toast from 'react-native-simple-toast';
import AppMainHeader from '../../../../Global/Components/AppMainHeader';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppButton from '../../../../Global/Components/AppButton';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import RNScreenshotPrevent, {
  addListener,
} from 'react-native-screenshot-prevent';
import {useDirection} from '../../../../localization/DirectionProvider';

const ShowWalletPhrase = props => {
  const [selectedMnemonic, setSelectedMnemonic] = useState([]);
  const [copyVal, seedCopyFunc] = useState('');
  const [qrdata, setQrData] = useState('');

  const selectedWalletNameDetails = useSelector(
    state => state.walletNameEditReducer.walletName,
  );

  useEffect(() => {
    var mnemonic = selectedWalletNameDetails?.item?.mnemonic?.split(' ');
    setSelectedMnemonic(mnemonic);
    seedCopyFunc(selectedWalletNameDetails.item.mnemonic);
    setQrData(selectedWalletNameDetails.item.mnemonic);
  }, [selectedWalletNameDetails]);

  const theme = useContext(themeContext);
  const {textAlign, rowDirection} = useDirection();
  const style = styles(theme);

  const cardBg = theme.PrimaryCardColor || theme.cardBackground;
  const borderColor = theme.theme === 'dark' ? '#2D3440' : '#E8ECF2';
  const iconBg =
    theme.theme === 'dark' ? 'rgba(4, 89, 186, 0.22)' : Colors.CARDCOLOR;

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        props.navigation.navigate('ShowWalletDetails');
      };
      BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => {
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, []),
  );

  useEffect(() => {
    RNScreenshotPrevent.enabled(true);
    const subscription = addListener(() => {
      console.log('Screenshot taken');
      Alert.alert(
        'Warning',
        'You have taken a screenshot of the app. This is prohibited due to security reasons.',
        [{text: 'I understand'}],
      );
    });

    return () => {
      subscription.remove();
      RNScreenshotPrevent.disableSecureView();
    };
  }, []);

  const mapData = () => {
    return selectedMnemonic.map((item, index) => {
      const backgroundColor = item.checked ? Colors.PRIMARY : cardBg;
      const color = item.checked ? Colors.WHITE : theme.text;
      return (
        <View
          key={index.toString()}
          style={[
            style.wordChip,
            {backgroundColor, borderColor},
          ]}>
          <Text style={style.wordIndex}>{index + 1}</Text>
          <Text
            style={[style.wordLabel, {color}]}
            numberOfLines={1}>
            {item}
          </Text>
        </View>
      );
    });
  };

  const copyToClipboard = () => {
    Clipboard.setString(copyVal);
    Toast.show('Phrase Copied!');
  };

  return (
    <>
      <SafeAreaView style={style.topInset} />
      <SafeAreaView style={style.container}>
        <AppMainHeader name="Recovery phrase" leftImage="walletDetails" />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={style.scrollContent}>
          <View style={style.heroBlock}>
            <View style={[style.heroIconWrap, {backgroundColor: iconBg, borderColor}]}>
              <Icon
                type={AppIcons.Feather}
                name="file-text"
                size={28}
                color={Colors.PRIMARY}
              />
            </View>
            <Text style={[style.title, {color: theme.text, textAlign}]}>
              Your recovery phrase
            </Text>
            <Text style={[style.subtitle, {textAlign}]}>
              Copy these words in the same order and store them in a safe place.
            </Text>
          </View>

          <View
            style={[
              style.phraseCard,
              {backgroundColor: cardBg, borderColor},
            ]}>
            <View style={[style.phraseGrid, {flexDirection: rowDirection}]}>
              {mapData()}
            </View>
          </View>

          <AppButton
            borderRadius={12}
            marginTop={16}
            marginBottom={4}
            width="92%"
            height={48}
            alignSelf="center"
            elevation={0}
            fontSize={14}
            backgroundColor={theme.primary || Colors.PRIMARY}
            fontColor={Colors.WHITE}
            fontFamily={Fonts.semiBold}
            value="Copy phrase"
            onPress={() => copyToClipboard()}
          />

          <View
            style={[
              style.warningCard,
              {
                flexDirection: rowDirection,
                backgroundColor:
                  theme.theme === 'dark'
                    ? 'rgba(251, 63, 78, 0.12)'
                    : Colors.LIGHTRED,
                borderColor:
                  theme.theme === 'dark' ? 'rgba(251, 63, 78, 0.35)' : '#F5C6CB',
              },
            ]}>
            <Icon
              type={AppIcons.Feather}
              name="alert-triangle"
              size={18}
              color={Colors.RED}
            />
            <Text style={[style.warningText, {textAlign}]}>
              If someone has your secret phrase, they will have full control of
              your wallet.
            </Text>
          </View>

          <Text style={[style.qrSectionLabel, {color: Colors.GREY, textAlign}]}>
            QR code
          </Text>
          <View
            style={[
              style.qrCard,
              {backgroundColor: cardBg, borderColor},
            ]}>
            {qrdata !== '' && (
              <View style={style.qrInner}>
                <QRCode value={qrdata} size={160} />
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
};

export default ShowWalletPhrase;

const styles = theme =>
  StyleSheet.create({
    topInset: {
      flex: 0,
      backgroundColor: Colors.PRIMARY,
    },
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 32,
    },
    heroBlock: {
      alignItems: 'center',
      paddingHorizontal: 8,
      marginBottom: 16,
    },
    heroIconWrap: {
      width: 64,
      height: 64,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      marginBottom: 12,
    },
    title: {
      fontFamily: Fonts.Bold,
      fontSize: 20,
    },
    subtitle: {
      marginTop: 8,
      fontFamily: Fonts.Medium,
      fontSize: 13,
      color: Colors.GREY,
      lineHeight: 20,
      maxWidth: 320,
    },
    phraseCard: {
      borderRadius: 16,
      borderWidth: 1,
      paddingHorizontal: 12,
      paddingVertical: 14,
    },
    phraseGrid: {
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 8,
    },
    wordChip: {
      width: '30%',
      minWidth: 96,
      flexGrow: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 10,
      borderRadius: 10,
      borderWidth: 1,
    },
    wordIndex: {
      width: 22,
      fontFamily: Fonts.semiBold,
      fontSize: 12,
      color: Colors.PRIMARY,
    },
    wordLabel: {
      flex: 1,
      fontFamily: Fonts.semiBold,
      fontSize: 14,
    },
    warningCard: {
      alignItems: 'flex-start',
      gap: 10,
      marginTop: 18,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
    },
    warningText: {
      flex: 1,
      fontFamily: Fonts.Medium,
      fontSize: 12,
      lineHeight: 18,
      color: Colors.RED,
    },
    qrSectionLabel: {
      marginTop: 24,
      marginBottom: 8,
      marginStart: 4,
      fontFamily: Fonts.semiBold,
      fontSize: 12,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    qrCard: {
      borderRadius: 16,
      borderWidth: 1,
      paddingVertical: 24,
      paddingHorizontal: 20,
      alignItems: 'center',
    },
    qrInner: {
      padding: 12,
      borderRadius: 12,
      backgroundColor: Colors.WHITE,
    },
  });
