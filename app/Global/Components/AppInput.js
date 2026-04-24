'use strict';
import React, {useContext, useState} from 'react';
import {
  Animated,
  TextInput,
  TouchableOpacity,
  View,
  Text,
  Dimensions,
  Image,
} from 'react-native';
import {Colors} from '../Theme/Colors';
import Icon from 'react-native-vector-icons/MaterialIcons';
import themeContext from '../Theme/themeContext';
import isEmpty from '../Helper/isEmpty';
import {Fonts} from '../../assets/Fonts/Fonts';

const AnimatedIcon = Animated.createAnimatedComponent(Icon);
const winWidth = Dimensions.get('window').width;
const AppInput = props => {
  const theme = useContext(themeContext);
  const [eyeOpen, setEyeOpen] = useState(false);
  const [eyeIcon, setEyeIcon] = useState('visibility-off');

  return (
    <View>
      <TextInput
        style={[
          {
            width: props.width ? props.width : winWidth * 0.9,
            borderRadius: props.borderRadius,
            borderWidth: props.borderWidth ? props.borderWidth : 0.7,
            paddingLeft: props.leftIcon ? 40 : 10,
            paddingRight: props.rightIcon
              ? 40
              : props.rightText
              ? 40
              : props.rightText2
              ? 70
              : 10,
            marginVertical: props.marginVertical ? props.marginVertical : 10,
            borderColor: props.borderColor ? props.borderColor : Colors.GREY,
            height: props.height ? props.height : 45,
            alignItems: props.alignItems ? props.alignItems : 'center',
            justifyContent: props.justifyContent
              ? props.justifyContent
              : 'center',
            backgroundColor: props.backgroundColor
              ? props.backgroundColor
              : theme.input,
            color: theme.text,
            fontSize: props.fontSize ? props.fontSize : 16,
            fontWeight: props.fontWeight,
            fontFamily: props.fontFamily ? props.fontFamily : Fonts.semiBold,
            alignSelf: props.alignSelf,
            textAlignVertical: props.textAlignVertical,
          },
          props.style,
        ]}
        value={!isEmpty(props.value) ? props.value : ''}
        autoCapitalize={'none'}
        editable={props.editable}
        maxLength={props.maxLength}
        keyboardType={props.keyboardType}
        multiline={props.isMultiLine ? props.isMultiLine : false}
        numberOfLines={props.numberOfLines}
        placeholder={props.placeholder}
        placeholderTextColor={props.placeholderTextColor}
        onChangeText={props.onChangeText}
        selectionColor={props?.selectionColor}
        secureTextEntry={props.isPassword && !eyeOpen ? true : false}
      />
      <Text
        fontSize={12}
        style={{display: props.error ? 'flex' : 'none'}}
        value={props.error}
        fontColor={Colors.RED}
      />
      {props.rightText ? (
        <TouchableOpacity
          onPress={props.rightTextonPress}
          style={{position: 'absolute', top: 25, right: 30}}>
          <Text
            style={{
              color: theme.text,
              fontFamily: Fonts.Regular,
            }}>
            {props.rightText}
          </Text>
        </TouchableOpacity>
      ) : (
        <View />
      )}
      {props.rightText2 ? (
        <TouchableOpacity
          onPress={props.rightText2onPress}
          style={{
            borderWidth: 0.3,
            borderColor: Colors.GREY,
            paddingHorizontal: 13,
            paddingVertical: 3,
            borderRadius: 5,
            position: 'absolute',
            top: 22,
            right: props.rightText ? 75 : 30,
          }}>
          <Text
            style={{
              color: Colors.GREY,
              fontFamily: Fonts.semiBold,
            }}>
            {props.rightText2}
          </Text>
        </TouchableOpacity>
      ) : (
        <View />
      )}
      {props.leftText ? (
        <Text
          style={{
            position: 'absolute',
            top: 25,
            left: 30,
            color: theme.text,
            fontFamily: Fonts.Regular,
          }}>
          {props.leftText}
        </Text>
      ) : (
        <View />
      )}
      {props.leftIcon ? (
        <TouchableOpacity
          onPress={props.leftIconPress}
          style={{
            position: 'absolute',
            top: 20,
            left: 30,
          }}>
          <Image
            source={props.iconName}
            style={[
              {
                width: 35,
                height: 35,
                borderRadius: 5,
              },
            ]}
          />
        </TouchableOpacity>
      ) : (
        <View />
      )}
      {props.rightIcon ? (
        <TouchableOpacity
          onPress={props.rightIconPress}
          style={{
            position: 'absolute',
            top: 20,
            right: 30,
          }}>
          <Image
            source={props.iconName}
            style={[
              {
                width: 35,
                height: 35,
                borderRadius: 5,
              },
            ]}
          />
        </TouchableOpacity>
      ) : (
        <View />
      )}

      {props.isPassword ? (
        <TouchableOpacity
          style={{
            position: 'absolute',
            top: 25,
            right: 30,
          }}
          onPress={() => {
            if (eyeOpen) {
              setEyeIcon('visibility-off');
              setEyeOpen(false);
            } else {
              setEyeIcon('visibility');
              setEyeOpen(true);
            }
          }}>
          <AnimatedIcon color={Colors.GREY} size={24} name={eyeIcon} />
        </TouchableOpacity>
      ) : (
        <View />
      )}
    </View>
  );
};

export default AppInput;
