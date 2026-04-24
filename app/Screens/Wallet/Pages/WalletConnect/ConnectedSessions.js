import '@walletconnect/react-native-compat';
import React, {useContext, useState, useCallback} from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  Image,
  StyleSheet,
  Alert,
  FlatList,
} from 'react-native';
import {disconnectWallet, provider} from './Actions/HandleInitialization';
import {Fonts} from '../../../../assets/Fonts/Fonts';
import {Colors} from '../../../../Global/Theme/Colors';
import themeContext from '../../../../Global/Theme/themeContext';
import isEmpty from '../../../../Global/Helper/isEmpty';
import AppLoader from '../../../../Global/Components/AppLoader';

const ConnectedSessions = props => {
  //theme config
  const theme = useContext(themeContext);
  const [loader, setLoader] = useState(false);
  let sessions = !isEmpty(provider)
    ? Object.values(provider?.getActiveSessions())
    : [];
  const topicValue = sessions[0]?.topic;
  let value;

  async function disconnectSession(topic) {
    try {
      setLoader(true);
      await disconnectWallet(topic);
      setLoader(false);
      setTimeout(() => {
        sessions = !isEmpty(provider)
          ? Object.values(provider?.getActiveSessions())
          : [];
      }, 3000);
    } catch (e) {
      setLoader(false);
      console.log('error on disconnect', e);
    }
  }

  const IndividualSession = ({name, icons, url}) => {
    const icon = icons ? icons : null;
    return (
      <View style={styles.sessionContainer}>
        <View style={styles.flexRow}>
          {icon ? (
            <Image
              source={{uri: icon}}
              style={styles.iconContainer}
              resizeMode="contain"
            />
          ) : null}
          <View style={styles.textContainer}>
            <Text style={[styles.mainText, {color: theme.text}]}>
              {name ? name : 'No Name'}
            </Text>
            <Text style={styles.greyText}>{url?.slice(8)} </Text>
          </View>
        </View>
      </View>
    );
  };

  const _renderItem = ({item, index}) => {
    const {name, icons, url} = item?.peer.metadata;
    value = item?.peer?.metadata?.icons;

    return (
      <TouchableOpacity
        onPress={() => {
          Alert.alert(
            'Disconnect Session',
            'Are you sure want to disconnect?',
            [
              {
                text: 'Cancel',
                onPress: () => console.log('Cancel Pressed'),
                style: 'cancel',
              },
              {
                text: 'OK',
                onPress: () => {
                  if (topicValue != undefined) {
                    disconnectSession(item?.topic);
                  }
                },
              },
            ],
            {cancelable: false},
          );
        }}>
        <IndividualSession key={index} icons={value[0]} name={name} url={url} />
      </TouchableOpacity>
    );
  };
  const keyExtractor = useCallback((item, index) => index.toString(), []);

  return (
    <>
      <AppLoader loading={loader} />
      {sessions?.length == 0 ? (
        <View
          style={{flex: 0.5, alignSelf: 'center', justifyContent: 'center'}}>
          <Text style={[styles.mainText, {color: Colors.GREY}]}>
            No Sessions Found!
          </Text>
        </View>
      ) : (
        <FlatList
          data={sessions}
          showsVerticalScrollIndicator={false}
          renderItem={_renderItem}
          keyExtractor={keyExtractor}
        />
      )}
    </>
  );
};
export default ConnectedSessions;
const styles = StyleSheet.create({
  sessionContainer: {
    marginHorizontal: 10,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconContainer: {
    height: 40,
    width: 40,
    borderRadius: 20,
  },
  flexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '90%',
  },
  textContainer: {
    marginHorizontal: 10,
  },
  mainText: {
    fontSize: 14,
    fontFamily: Fonts.semiBold,
  },
  greyText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.GREY,
  },
});
