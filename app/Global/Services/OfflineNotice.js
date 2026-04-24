import React, {useEffect, useContext} from 'react';
import {View, Text, Dimensions, SafeAreaView} from 'react-native';
import {useNetInfo} from '@react-native-community/netinfo';
import themeContext from '../Theme/themeContext';
import {Fonts} from '../../assets/Fonts/Fonts';
import Icon, {AppIcons} from '../Components/AppIcons';
import {Colors} from '../Theme/Colors';

const {width} = Dimensions.get('window');

const OfflineNotice = () => {
  const theme = useContext(themeContext);
  const netInfo = useNetInfo();
  useEffect(() => {}, [netInfo]);

  return (
    <SafeAreaView style={{flex: 1}}>
      <View
        style={{
          flex: 1,
          backgroundColor: theme.background,
          justifyContent: 'center',
          alignItems: 'center',
        }}>
        <Icon
          type={AppIcons.MaterialIcons}
          name={'signal-wifi-connected-no-internet-4'}
          size={50}
          color={Colors.PRIMARY}
          style={{
            alignSelf: 'center',
          }}
        />
        <Text
          style={{
            color: theme.text,
            fontFamily: Fonts.semiBold,
            fontSize: 12,
          }}>
          No Internet Connection
        </Text>
      </View>
    </SafeAreaView>
  );
};
export default OfflineNotice;
