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
import {Fonts} from '../../assets/Fonts/Fonts';
import Icon from '../../Global/Components/AppIcons';
import themeContext from '../Theme/themeContext';
import LinearGradient from 'react-native-linear-gradient';

const windowsWidth = Dimensions.get('window').width;

const AppButton = props => {
  const theme = useContext(themeContext);
  const isDark = theme.theme === 'dark';
  const isDisabled = Boolean(props.disabled);

  const disabledBg = isDark ? '#252F45' : Colors.CARDCOLOR;
  const disabledBorder = isDark ? '#3D4A63' : '#C5D9F5';
  const disabledText = isDark ? '#7A8BA8' : '#6B7390';

  let backgroundColor = theme.primary || Colors.PRIMARY;
  let borderColor = props.borderColor;
  let borderWidth = props.borderWidth ?? 0;

  if (isDisabled) {
    backgroundColor = props.backgroundColor || disabledBg;
    borderColor = props.borderColor || disabledBorder;
    borderWidth = props.borderWidth ?? 1;
  } else if (props.backgroundColor) {
    backgroundColor = props.backgroundColor;
  }

  const textColor =
    props.fontColor || (isDisabled ? disabledText : Colors.WHITE);

  const usePrimaryGradient =
    !isDisabled && !props.backgroundColor && !props.disableGradient;

  return (
    <TouchableOpacity
      onPress={props.onPress}
      activeOpacity={isDisabled ? 1 : 0.7}
      disabled={isDisabled}
      style={[
        {
          width: props.width ? props.width : windowsWidth * 1,
          borderRadius: props.borderRadius,
          borderColor,
          borderWidth,
          height: props.height ? props.height : 50,
          alignItems: props?.alignItems ? props?.alignItems : 'center',
          justifyContent: 'center',
          backgroundColor: backgroundColor,
          elevation: isDisabled ? 0 : props.elevation,
          marginBottom: props.marginBottom,
          alignSelf: props.alignSelf,
          marginTop: props.marginTop,
          opacity: isDisabled ? 0.95 : 1,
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
              color: textColor,
              fontSize: props.fontSize,
              fontFamily: props.fontFamily || Fonts.semiBold,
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
