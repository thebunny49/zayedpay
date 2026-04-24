'use strict';
import React, {useContext} from 'react';
import {
  Text,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Image,
  View,
} from 'react-native';
import {Colors} from '../Theme/Colors';
import Icon from '../../Global/Components/AppIcons';
import themeContext from '../Theme/themeContext';
import LinearGradient from 'react-native-linear-gradient';

const windowsWidth = Dimensions.get('window').width;

const AppButton = props => {
  const theme = useContext(themeContext);
  var backgroundColor = Colors.PRIMARY;

  if (props.disabled) {
    backgroundColor = 'grey';
  } else if (props.backgroundColor) {
    backgroundColor = props.backgroundColor;
  } else {
    backgroundColor = theme.primary || Colors.PRIMARY;
  }
  const usePrimaryGradient =
    !props.disabled && !props.backgroundColor && !props.disableGradient;
  return (
    <TouchableOpacity
      onPress={props.onPress}
      activeOpacity={0.7}
      disabled={props.disabled}
      style={[
        {
          width: props.width ? props.width : windowsWidth * 1,
          borderRadius: props.borderRadius,
          borderColor: props.borderColor,
          borderWidth: props.borderWidth,
          height: props.height ? props.height : 50,
          alignItems: props?.alignItems ? props?.alignItems : 'center',
          justifyContent: 'center',
          backgroundColor: backgroundColor,
          elevation: props.elevation,
          marginBottom: props.marginBottom,
          alignSelf: props.alignSelf,
          marginTop: props.marginTop,
        },
        props.style,
      ]}>
      {usePrimaryGradient ? (
        <LinearGradient
          start={{x: 0, y: 0.5}}
          end={{x: 1, y: 0.5}}
          colors={['#0133A0', '#0459BA', '#0774CC']}
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            borderRadius: props.borderRadius,
          }}
        />
      ) : null}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginHorizontal: props?.marginHorizontal
            ? props.marginHorizontal
            : '',
        }}>
        {props.lefticon ? (
          <Icon
            type={props?.icontype}
            name={props?.icon}
            size={props?.isize ? props?.isize : 30}
            color={props?.iconcolor}
            style={{
              bottom: 3,
              alignContent: 'center',
            }}
          />
        ) : (
          <View />
        )}
        {props.imageName && (
          <Image
            source={props.imageName}
            style={[
              {
                display: props.loading ? 'none' : 'flex',
                width: props?.iwidth ? props?.iwidth : 20,
                height: props?.iheight ? props?.iheight : 20,
                tintColor: props?.tintColor,
              },
            ]}
          />
        )}
        <Text
          style={[
            {
              textAlign: 'center',
              display: props.loading ? 'none' : 'flex',
              color: props.fontColor,
              fontSize: props.fontSize,
              fontFamily: props.fontFamily,
              fontWeight: props.fontWeight,
              marginStart: props.marginStartText,
              marginHorizontal: props.marginHorizontalText,
            },
          ]}>
          {props.value}
        </Text>
        {props.righticon ? (
          <Icon
            type={props?.icontype}
            name={props?.icon}
            size={props?.isize ? props?.isize : 20}
            color={props?.iconcolor}
            style={{
              bottom: 3,
              right: props?.rightposition,
            }}
          />
        ) : (
          <View />
        )}
      </View>
      <ActivityIndicator
        style={{display: props.loading ? 'flex' : 'none'}}
        color={Colors.WHITE}
      />
    </TouchableOpacity>
  );
};

export default AppButton;
