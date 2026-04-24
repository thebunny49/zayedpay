import React, {useEffect, useState, useContext} from 'react';
import {
  Text,
  View,
  TouchableHighlight,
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
import AppHeader from '../../../../Global/Components/AppHeader';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import AppButton from '../../../../Global/Components/AppButton';
import RNScreenshotPrevent, {
  addListener,
} from 'react-native-screenshot-prevent';

const ShowWalletPhrase = props => {
  const [selectedMnemonic, setSelectedMnemonic] = useState([]);
  const [copyVal, seedCopyFunc] = useState('');
  const [qrdata, setQrData] = useState('');
  //redux
  const selectedWalletNameDetails = useSelector(
    state => state.walletNameEditReducer.walletName,
  );

  useEffect(() => {
    var mnemonic = selectedWalletNameDetails?.item?.mnemonic?.split(' ');
    setSelectedMnemonic(mnemonic);
    seedCopyFunc(selectedWalletNameDetails.item.mnemonic);
    setQrData(selectedWalletNameDetails.item.mnemonic);
  }, [selectedWalletNameDetails]);

  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        props.navigation.navigate('ShowWalletDetails');
      };
      // Add Event Listener for hardwareBackPress
      BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => {
        // Once the Screen gets blur Remove Event Listener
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
  /**
   * add item for dynamic interests
   */
  const Item = ({item, count, onPress, textColor, backgroundColor}) => (
    <TouchableHighlight
      onPress={onPress}
      style={{
        backgroundColor: backgroundColor,
        borderColor: Colors.GREY,
        marginRight: 10,
        marginTop: 12,
        alignItems: 'center',
        borderStyle: 'solid',
        paddingHorizontal: 12,
        borderRadius: 5,
        paddingVertical: 8,
      }}>
      <Text
        style={{
          paddingHorizontal: 5,
          color: textColor,
          fontSize: 14,
          fontFamily: Fonts.semiBold,
        }}>
        {count + 1}.{item}
      </Text>
    </TouchableHighlight>
  );

  /**
   * map interests in the array
   */
  const mapData = () => {
    return selectedMnemonic.map((item, index) => {
      const backgroundColor = item.checked ? Colors.PRIMARY : Colors.WHITE;
      const color = item.checked ? Colors.WHITE : Colors.GREY;
      //console.log(seedList)
      return (
        <Item
          key={index.toString()}
          item={item}
          count={index}
          backgroundColor={backgroundColor}
          textColor={color}
        />
      );
    });
  };

  const copyToClipboard = () => {
    Clipboard.setString(copyVal);
    Toast.show('Phrase Copied!');
  };

  return (
    <>
      <SafeAreaView
        style={{
          flex: 0,
          backgroundColor: Colors.PRIMARY,
        }}
      />
      <AppHeader name={'View Phrase'} leftImage={'walletDetails'} />
      <SafeAreaView style={style.container}>
        <ScrollView>
          <View style={{marginTop: '10%'}}>
            <View style={{marginHorizontal: 20}}>
              <Text style={style.pharseTxt}>Your Recovery Phrase</Text>
              <Text style={style.des}>
                Copy these Recovery phrases in the same order and stored them in
                a safe place
              </Text>
            </View>
            <View style={style.mapData}>{mapData()}</View>

            {/* copy btn section */}

            <View style={{marginTop: 10}}>
              <AppButton
                borderRadius={25}
                marginBottom={5}
                marginTop={10}
                width={'40%'}
                height={40}
                alignSelf={'center'}
                elevation={5}
                fontSize={12}
                backgroundColor={theme.primary}
                fontColor={Colors.WHITE}
                fontFamily={Fonts.Bold}
                value={'COPY'}
                onPress={() => copyToClipboard()}
              />
            </View>
            {/* notes section */}

            <Text
              style={{
                fontFamily: Fonts.semiBold,
                fontSize: 12,
                color: 'red',
                marginTop: 10,
                width: '80%',
                textAlign: 'center',
                alignSelf: 'center',
              }}>
              If someone has your secret phrase, they will have full control of
              your wallet.
            </Text>
            <View
              style={{
                alignSelf: 'center',
                justifyContent: 'center',
                marginTop: 40,
                backgroundColor: Colors.WHITE,
                elevation: 10,
                shadowColor: Colors.GREY,
                shadowOffset: {width: 0, height: 2},
                paddingVertical: 20,
                paddingHorizontal: 20,
                marginHorizontal: 40,
                borderRadius: 10,
                bottom: 5,
              }}>
              {qrdata != '' && (
                <View style={{alignSelf: 'center'}}>
                  <QRCode value={qrdata} />
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
};
export default ShowWalletPhrase;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scanTxt: {
      fontFamily: Fonts.Bold,
      fontSize: 12,
      color: Colors.PRIMARY,
      textAlign: 'center',
    },
    continueBtn: {
      borderRadius: 10,
      height: 45,
      width: '50%',
      alignSelf: 'center',
      marginTop: 20,
      backgroundColor: Colors.PRIMARY,
    },
    copyTxt: {
      fontFamily: Fonts.Bold,
      fontSize: 18,
      color: Colors.PRIMARY,
      textAlign: 'center',
    },
    copyView: {
      marginTop: '5%',
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
    },
    mapData: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      marginHorizontal: 10,
      marginTop: 15,
    },
    des: {
      fontFamily: Fonts.semiBold,
      fontSize: 12,
      color: Colors.GREY,
      textAlign: 'center',
      marginHorizontal: 20,
    },
    pharseTxt: {
      fontFamily: Fonts.semiBold,
      fontSize: 20,
      color: theme.text,
      textAlign: 'center',
    },
  });
