'use strict';
import React, {memo, useContext} from 'react';
import {View, Text, StyleSheet, Dimensions, Pressable} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import themeContext from '../Theme/themeContext';
import {Colors} from '../Theme/Colors';
import {Fonts} from '../../assets/Fonts/Fonts';

const screenHeight = Dimensions.get('window').height;

const AppPhonePad = props => {
  const {setAmount, amount} = props;
  const theme = useContext(themeContext);
  const styles = style(theme);

  const getValues = val => {
    setAmount(prevState =>
      val == 'remove'
        ? amount?.slice(0, amount?.length - 1)
        : prevState + val?.toString(),
    );
  };

  return (
    <View>
      <View style={{height: screenHeight * 0.3}}>
        <View style={styles.inputContainer}>
          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('1');
            }}>
            <Text style={styles.font}>1</Text>
          </Pressable>

          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('2');
            }}>
            <Text style={styles.font}>2</Text>
          </Pressable>

          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('3');
            }}>
            <Text style={styles.font}>3</Text>
          </Pressable>
        </View>

        <View style={styles.inputContainer}>
          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('4');
            }}>
            <Text style={styles.font}>4</Text>
          </Pressable>

          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('5');
            }}>
            <Text style={styles.font}>5</Text>
          </Pressable>

          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('6');
            }}>
            <Text style={styles.font}>6</Text>
          </Pressable>
        </View>

        <View style={styles.inputContainer}>
          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('7');
            }}>
            <Text style={styles.font}>7</Text>
          </Pressable>

          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('8');
            }}>
            <Text style={styles.font}>8</Text>
          </Pressable>

          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('9');
            }}>
            <Text style={styles.font}>9</Text>
          </Pressable>
        </View>

        <View style={styles.inputContainer}>
          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              amount.includes('.') ? null : getValues('.');
            }}>
            <Text style={styles.font}>.</Text>
          </Pressable>

          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onPress={() => {
              getValues('0');
            }}>
            <Text style={styles.font}>0</Text>
          </Pressable>

          <Pressable
            android_ripple={styles.rippleStyle}
            style={styles.content}
            onLongPress={() => {
              setAmount('');
            }}
            onPress={() => {
              getValues('remove');
            }}>
            <Icon name="backspace" size={30} color={theme.text} />
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const style = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    inputContainer: {
      flex: 1,
      flexDirection: 'row',
    },
    rippleStyle: {
      color: Colors.GREY,
      borderless: false,
    },
    content: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.background,
    },
    font: {
      fontSize: 16,
      fontFamily: Fonts.Bold,
      color: theme.text,
    },
    press: {
      width: '100%',
      alignItems: 'center',
    },
  });

export default memo(AppPhonePad);
