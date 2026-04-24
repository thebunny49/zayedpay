import React, {useEffect, useState, useContext} from 'react';
import {
  Text,
  View,
  TouchableHighlight,
  SafeAreaView,
  StyleSheet,
  ScrollView,
  BackHandler,
  AppState,
  Alert,
} from 'react-native';
import themeContext from '../../../../Global/Theme/themeContext';
import Clipboard from '@react-native-clipboard/clipboard';
import {Colors} from '../../../../Global/Theme/Colors';
import {useDispatch} from 'react-redux';
import {addSeedData} from '../../../../Redux/Actions/seedDataAction';
import {useFocusEffect} from '@react-navigation/native';
import Toast from 'react-native-simple-toast';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import Icon, {AppIcons} from '../../../../Global/Components/AppIcons';
import AppButton from '../../../../Global/Components/AppButton';
import {generatePhrase} from '../../../../BlockChainActions/Wallet';
import isEmpty from '../../../../Global/Helper/isEmpty';
import RNScreenshotPrevent, {
  addListener,
} from 'react-native-screenshot-prevent';

const CopyPharse = props => {
  //redux
  const dispatch = useDispatch();
  const setSeedDataRedux = item => dispatch(addSeedData(item));

  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);

  //api states
  const [copyVal, seedCopyFunc] = useState('');
  const [seedListArr, seedListArrFunc] = useState([]);
  const [seedList, seedListArray] = useState([]);
  const [disabled, pressButton] = useState(false);
  const routes = props.navigation.getState()?.routes;
  const prevRoute = routes[routes.length - 2];
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        if (prevRoute?.name != 'CreateWallet') {
          props.navigation.navigate('Onboarding2');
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
  // Add a listener for screenshot events
  useEffect(() => {
    RNScreenshotPrevent.enabled(true);
    const subscription = addListener(() => {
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

  useFocusEffect(
    React.useCallback(() => {
      const handleAppStateChange = nextAppState => {
        if (nextAppState === 'active') {
          // checkForScreenshot();
        }
      };

      const checkForScreenshot = async () => {
        Alert.alert(
          'Screenshot Detected',
          'Taking screenshots is not allowed.',
        );
      };

      const subscription = AppState.addEventListener(
        'change',
        handleAppStateChange,
      );

      return () => {
        subscription.remove();
      };
    }, []),
  );
  const copyToClipboard = () => {
    Clipboard.setString(copyVal);
    Toast.show('Phrase Copied!');
  };

  //for seed generate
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
          fontSize: 12,
          fontFamily: Fonts.Medium,
        }}>
        {count + 1}.{item}
      </Text>
    </TouchableHighlight>
  );

  /**
   * map interests in the array
   */
  const mapData = () => {
    return seedListArr?.map((item, index) => {
      const backgroundColor = item.checked ? Colors.PRIMARY : Colors.WHITE;
      const color = item.checked ? Colors.WHITE : Colors.BLACK;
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

  return (
    <SafeAreaView style={style.container}>
      <ScrollView>
        <View
          style={{
            flexDirection: 'row',
            marginHorizontal: 20,
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 20,
          }}>
          <Icon
            type={AppIcons.EvilIcons}
            name={'chevron-left'}
            size={35}
            color={theme.text}
            onPress={() => {
              if (disabled == false) {
                pressButton(true);
                setTimeout(() => {
                  pressButton(false);
                }, 1500);

                if (prevRoute.name != 'CreateWallet') {
                  props.navigation.navigate('Onboarding');
                } else {
                  props.navigation.navigate('CreateWallet');
                }
              }
            }}
          />

          <Text
            style={{
              fontFamily: Fonts.Bold,
              fontSize: 20,
              color: theme.text,
              flex: 1,
              textAlign: 'center',
              left: -10,
            }}>
            Create Wallet
          </Text>
        </View>

        <View style={{marginTop: 25}}>
          <View style={{marginHorizontal: 20}}>
            <Text style={style.pharseTxt}>Your Recovery Phrase</Text>
            <Text style={style.des}>
              Copy these Recovery phrases in the same order and stored them in a
              safe place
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
              fontColor={theme.background}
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
        </View>
      </ScrollView>

      {/* next btn section */}
      <View style={{flex: 1, justifyContent: 'flex-end', marginBottom: 60}}>
        <AppButton
          borderRadius={25}
          marginBottom={5}
          marginTop={10}
          alignSelf={'center'}
          elevation={5}
          fontSize={14}
          backgroundColor={theme.primary}
          fontColor={theme.background}
          fontFamily={Fonts.Bold}
          value={'NEXT'}
          width={'90%'}
          onPress={() => {
            if (seedList.length != 0) {
              setSeedDataRedux(seedList);
              props.navigation.navigate('ValidatePhrase');
            }
          }}
        />
      </View>
    </SafeAreaView>
  );
};
export default CopyPharse;

const styles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.cardBackground,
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
      marginHorizontal: 30,
    },
    pharseTxt: {
      fontFamily: Fonts.semiBold,
      fontSize: 20,
      color: theme.text,
      textAlign: 'center',
    },
  });
