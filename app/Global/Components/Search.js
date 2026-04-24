import React, {useContext} from 'react';
import {View} from 'react-native';
import themeContext from '../Theme/themeContext';
import {Colors} from '../Theme/Colors';
import {Fonts} from '../../assets/Fonts/Fonts';
import {Searchbar} from 'react-native-paper';

const Search = props => {
  const theme = useContext(themeContext);
  return (
    <View>
      <Searchbar
        placeholder="Search"
        style={{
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
        }}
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
