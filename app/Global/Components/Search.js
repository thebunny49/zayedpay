import React, {useContext} from 'react';
import {View, StyleSheet} from 'react-native';
import themeContext from '../Theme/themeContext';
import {Colors} from '../Theme/Colors';
import {Fonts} from '../../assets/Fonts/Fonts';
import {Searchbar} from 'react-native-paper';
import {useDirection} from '../../localization/DirectionProvider';

const Search = props => {
  const theme = useContext(themeContext);
  const isDark = theme.theme === 'dark';
  const {textAlign, writingDirection, rowDirection} = useDirection();

  const backgroundColor =
    props.backgroundColor ?? (isDark ? theme.PrimaryCardColor : '#FFFFFF');
  const borderColor =
    props.borderColor ?? (isDark ? '#374151' : '#E2E8F0');
  const placeholderTextColor =
    props.placeholderTextColor ?? (isDark ? '#9CA3AF' : '#94A3B8');
  const iconColor = props.iconColor ?? (isDark ? '#9CA3AF' : '#64748B');
  const textColor = props.color ?? (isDark ? theme.text : '#111827');
  const borderRadius = props.borderRadius ?? 12;

  return (
    <View style={props.containerStyle}>
      <Searchbar
        placeholder={props?.placeholder || 'Search'}
        style={[
          styles.bar,
          {
            flexDirection: rowDirection,
            backgroundColor,
            borderColor,
            borderRadius,
            height: props.height ?? 48,
            marginTop: props?.marginTop,
            marginHorizontal: props?.marginHorizontal,
          },
          props?.style,
        ]}
        iconColor={iconColor}
        placeholderTextColor={placeholderTextColor}
        inputStyle={{
          color: textColor,
          fontSize: props?.fontSize ?? 14,
          fontFamily: props?.fontFamily ?? Fonts.Medium,
          textAlign,
          writingDirection,
          paddingLeft: 0,
          paddingRight: 0,
          paddingStart: 4,
          paddingEnd: 8,
          minHeight: 0,
          includeFontPadding: false,
          ...props?.inputStyle,
        }}
        selectionColor={Colors.PRIMARY}
        onChangeText={props?.onChangeText}
        value={props?.value}
        onFocus={props?.onFocus}
        onBlur={props?.onBlur}
        editable={props?.editable}
        elevation={props?.elevation ?? 0}
      />
    </View>
  );
};

export default Search;

const styles = StyleSheet.create({
  bar: {
    borderWidth: 1,
    elevation: 0,
    shadowOpacity: 0,
  },
});
