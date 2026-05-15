import React, {useContext} from 'react';
import {View} from 'react-native';
import themeContext from '../Theme/themeContext';
import {Colors} from '../Theme/Colors';
import {Fonts} from '../../assets/Fonts/Fonts';
import {Searchbar} from 'react-native-paper';
import {useDirection} from '../../localization/DirectionProvider';

const Search = props => {
  const theme = useContext(themeContext);
  const {textAlign, writingDirection, rowDirection} = useDirection();
  return (
    <View>
      <Searchbar
        placeholder={props?.placeholder || 'Search'}
        style={[
          {
            // Paper Searchbar uses flexDirection: 'row' internally; override so icon
            // sits on the correct edge when language is RTL before I18nManager restarts.
            flexDirection: rowDirection,
            backgroundColor: props?.backgroundColor
              ? props?.backgroundColor
              : theme.theme == 'dark'
              ? theme.PrimaryCardColor
              : theme.cardBackground,
            borderColor: props?.borderColor ? props?.borderColor : Colors.GREY,
            elevation: props?.elevation ? props?.elevation : 0,
            marginTop: props?.marginTop,
            marginHorizontal: props?.marginHorizontal,
            borderRadius: props?.borderRadius,
          },
          props?.style,
        ]}
        iconColor={props?.iconColor ? props?.iconColor : Colors.GREY}
        placeholderTextColor={
          props?.placeholderTextColor
            ? props?.placeholderTextColor
            : Colors.GREY
        }
        inputStyle={{
          color: props?.color ? props?.color : theme.text,
          fontSize: props?.fontSize ? props?.fontSize : 14,
          fontFamily: props?.fontFamily ? props?.fontFamily : Fonts.Medium,
          alignSelf: props?.alignSelf ? props?.alignSelf : 'center',
          textAlign,
          writingDirection,
          // Paper defaults to paddingLeft; use logical padding so RTL matches LTR spacing.
          paddingLeft: 0,
          paddingRight: 0,
          paddingStart: 8,
          paddingEnd: 8,
        }}
        selectionColor={props?.alignSelf ? props?.alignSelf : theme.text}
        onChangeText={props?.onChangeText}
        value={props?.value}
        onFocus={props?.onFocus}
        onBlur={props?.onBlur}
        editable={props?.editable}
      />
    </View>
  );
};
export default Search;
