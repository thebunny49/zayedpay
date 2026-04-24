'use strict';
import React, {useContext} from 'react';
import {StyleSheet, View, Modal, Text, TouchableOpacity} from 'react-native';
import {Fonts} from '../../assets/Fonts/Fonts';
import themeContext from '../Theme/themeContext';
import Icon, {AppIcons} from '../../Global/Components/AppIcons';
import AppButton from './AppButton';
import {Colors} from '../Theme/Colors';

const AppModel = props => {
  const {
    modalVisible,
    setModalVisible,
    title,
    description,
    isokBtn,
    isokBtnFun,
    iscloseBtn,
    iscloseBtnFun,
    okTitle,
    closeTitle,
    icnType,
    icnName,
  } = props;

  //theme config
  const theme = useContext(themeContext);
  const style = styles(theme);

  return (
    <Modal
      transparent={true}
      visible={modalVisible}
      onRequestClose={() => {
        setModalVisible(!modalVisible);
      }}>
      <View style={style.modalBackground}>
        <View style={[style.modelContent, {backgroundColor: theme.background}]}>
          <View style={{marginTop: 10}} />

          <Icon
            type={icnType}
            name={icnName}
            size={40}
            color={theme.text}
            style={{
              alignSelf: 'center',
            }}
          />

          <Text style={[style.title, {color: theme.text}]}>{title}</Text>
          <Text style={[style.des, {color: Colors.LIGHTGREY}]}>
            {description}
          </Text>
          <View style={{marginTop: 10}} />
          {isokBtn && (
            <AppButton
              borderRadius={10}
              marginTop={10}
              alignSelf={'center'}
              elevation={5}
              fontSize={14}
              height={45}
              backgroundColor={theme.primary}
              fontColor={Colors.WHITE}
              fontFamily={Fonts.Bold}
              value={okTitle}
              onPress={isokBtnFun}
            />
          )}
          {iscloseBtn && (
            <TouchableOpacity onPress={iscloseBtnFun}>
              <Text style={[style.des, {color: Colors.LIGHTGREY}]}>
                {closeTitle}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = theme =>
  StyleSheet.create({
    modalBackground: {
      flex: 1,
      backgroundColor: '#00000040',
      alignItems: 'center',
      justifyContent: 'center',
    },
    modelContent: {
      borderRadius: 10,
      marginHorizontal: 10,
      padding: 15,
      borderColor: theme.primary,
      borderWidth: 0.8,
    },
    img: {
      width: 100,
      height: 100,
      resizeMode: 'contain',
      alignSelf: 'center',
    },
    title: {
      fontFamily: Fonts.semiBold,
      fontSize: 16,
      marginTop: 5,
      textAlign: 'center',
    },
    des: {
      fontSize: 14,
      fontFamily: Fonts.Medium,
      marginTop: 10,
      textAlign: 'center',
    },
  });

export default AppModel;
