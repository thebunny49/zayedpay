'use strict';
import React, {memo, useContext} from 'react';
import {StyleSheet, View, Modal, ActivityIndicator, Text} from 'react-native';
import {Colors} from '../Theme/Colors';
import {Fonts} from '../../assets/Fonts/Fonts';
import themeContext from '../Theme/themeContext';
import isEmpty from '../Helper/isEmpty';

const AppLoader = props => {
  const {loading, msg} = props;
  const theme = useContext(themeContext);

  return (
    <Modal transparent={true} visible={loading}>
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          flexDirection: 'column',
          justifyContent: 'space-around',
          backgroundColor: '#00000040',
        }}>
        <View
          style={{
            height: 110,
            width: 130,
            borderRadius: 10,
            display: 'flex',
            alignItems: 'center',
            backgroundColor: theme.primary,
            justifyContent: 'space-around',
          }}>
          <ActivityIndicator
            animating={loading}
            color={Colors.WHITE}
            size="large"
          />
          <Text
            style={{
              fontSize: 12,
              fontFamily: Fonts.Bold,
              alignSelf: 'center',
              textAlign: 'center',
              color: Colors.WHITE,
            }}>
            {!isEmpty(msg) ? msg : 'Please Wait...'}
          </Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = theme =>
  StyleSheet.create({
    modalBackground: {
      flex: 1,
      alignItems: 'center',
      flexDirection: 'column',
      justifyContent: 'space-around',
      backgroundColor: '#00000040',
    },
    activityIndicatorWrapper: {
      height: 100,
      width: 100,
      borderRadius: 10,
      display: 'flex',
      alignItems: 'center',
      backgroundColor: theme.primary,
      justifyContent: 'space-around',
    },
    textStyle: {
      fontSize: 12,
      fontFamily: Fonts.Bold,
      alignSelf: 'center',
      textAlign: 'center',
    },
  });

export default memo(AppLoader);
