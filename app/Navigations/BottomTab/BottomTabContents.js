import React, {useContext, useRef, useEffect, memo, useState} from 'react';
import themeContext from '../../Global/Theme/themeContext';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Image,
  Dimensions,
  Animated,
  ImageBackground,
} from 'react-native';
import {Colors} from '../../Global/Theme/Colors';
import {Images} from '../../assets/Images/Images';
import {Fonts} from '../../assets/Fonts/Fonts';
import {
  SIZES,
  windowHeight,
  windowWidth,
} from '../../Global/Helper/HelperJSFunc';
import LinearGradient from 'react-native-linear-gradient';
import {SvgXml} from 'react-native-svg';

const {width} = Dimensions.get('window');

const BottomTabContents = ({state, navigation, descriptors}) => {
  const viewRef = useRef(null);
  const theme = useContext(themeContext);
  const colors = theme;
  const COLORS = Colors;
  const [tabWidth, setWidth] = useState(windowWidth);

  Dimensions.addEventListener('change', val => {
    setWidth(val.window.width);
  });

  const circlePosition = useRef(
    new Animated.Value(
      tabWidth < SIZES.container ? tabWidth / 2 : SIZES.container / 2.5,
    ),
  ).current;

  const onTabPress = index => {
    const tabW =
      tabWidth < SIZES.container
        ? tabWidth / state.routes.length
        : SIZES.container / state.routes.length; // Adjust this according to your tab width

    Animated.spring(circlePosition, {
      toValue: index * tabW,
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    onTabPress(state.index);
  }, [state.index]);

  return (
    <View
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 85,
        overflow: 'hidden',
        justifyContent: 'flex-end',
        zIndex: 3,
        backgroundColor: 'transparent',
      }}>
      <View
        style={{
          height: 60,
          backgroundColor: 'transparent', //'#06110C'
          // ...StyleSheet.absoluteFillObject,
          // opacity: 0.5,
        }}>
        <View
          style={[
            styles.container,
            {
              flexDirection: 'row',
              paddingHorizontal: 0,
              paddingTop: 0,
              paddingBottom: 0,
              // justifyContent: 'center',
            },
          ]}>
          <Animated.View style={{transform: [{translateX: circlePosition}]}}>
            <View
              style={{
                width:
                  tabWidth < SIZES.container
                    ? tabWidth / state.routes.length
                    : SIZES.container / state.routes.length,
                position: 'absolute',
                zIndex: 999,
                top: -15,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'transparent',
              }}>
              <LinearGradient
                start={{x: 0.2, y: 0.1}}
                end={{x: 0.4, y: 1.4}}
                colors={['#0133A0', '#0459BA', '#0774CC']}
                style={{
                  height: 50,
                  width: 50,
                  borderRadius: 30,
                  alignItems: 'center',
                  justifyContent: 'center',
                  shadowColor: '#0b2e1f',
                  shadowOffset: {
                    width: 0,
                    height: 1,
                  },
                  shadowOpacity: 0.15,
                  shadowRadius: 1,
                }}>
                {/* {console.log(circlePosition, 'circlePosition')} */}
                <Image
                  style={{
                    height: 22,
                    width: 22,
                    resizeMode: 'contain',
                    tintColor: Colors.WHITE,
                  }}
                  source={
                    state.index === 0
                      ? Images?.walletSelect
                      : state.index === 1
                      ? Images?.layerSelect
                      : state.index === 2
                      ? Images?.SwapSelect
                      : state.index === 3
                      ? Images?.settingSelect
                      : state.index === 4 && Images?.walletSelect
                  }
                />
              </LinearGradient>
            </View>
          </Animated.View>
          {state.routes.map((route, index) => {
            const {options} = descriptors[route.key];
            const label =
              options.tabBarLabel !== undefined
                ? options.tabBarLabel
                : options.title !== undefined
                ? options.title
                : route.name;

            const isFocused = state.index === index;

            const iconTranslateY = useRef(new Animated.Value(0)).current;
            Animated.timing(iconTranslateY, {
              toValue: isFocused ? -18 : 0,
              duration: 200,
              useNativeDriver: true,
            }).start();

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate({name: route.name, merge: true});
                onTabPress(index);
              }
            };

            return (
              <View
                style={[
                  styles.tabItem,
                  {
                    // position: 'absolute',
                    width: state.index == index ? '25%' : '25%',
                    zIndex: -1,
                  },
                ]}
                key={index}>
                <View
                  style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'transparent',
                  }}>
                  {state.index == index ? (
                    // <Image
                    //   style={{
                    //     width: '100%',
                    //     height: '100%',
                    //     resizeMode: 'stretch',
                    //     tintColor: '#111142',
                    //   }}
                    //   source={Images.BottomCurvePNG}
                    // />
                    <View
                      style={{
                        backgroundColor: '#0B2447',
                        width: '100%',
                        height: '100%',
                      }}
                    />
                  ) : (
                    <View
                      style={{
                        backgroundColor: '#0B2447',
                        width: '100%',
                        height: '100%',
                      }}
                    />
                  )}
                </View>
                <TouchableOpacity
                  disabled={
                    label === 'Home'
                      ? false
                      : label === 'Dapp'
                      ? false
                      : label === 'Zayedpay Swap'
                      ? false
                      : label === 'Settings'
                      ? false
                      : label === 'Wallet'
                      ? false
                      : true
                  }
                  style={styles.tabLink}
                  onPress={onPress}
                  activeOpacity={0.7}>
                  <Animated.View
                    style={{
                      transform: [{translateY: iconTranslateY}],
                    }}>
                    <Image
                      style={{
                        height: 22,
                        width: 22,
                        resizeMode: 'stretch',
                        marginBottom: isFocused ? 20 : 0,
                      }}
                      source={
                        label === 'Home'
                          ? isFocused
                            ? Images?.walletSelect
                            : Images?.walletNon
                          : label === 'Dapp'
                          ? isFocused
                            ? Images?.layerSelect
                            : Images?.layerNon
                          : label === 'Zayedpay Swap'
                          ? isFocused
                            ? Images?.SwapSelect
                            : Images?.SwapNon
                          : label === 'Settings'
                          ? isFocused
                            ? Images?.settingSelect
                            : Images?.settingNon
                          : label === 'Wallet' && isFocused
                          ? Images?.walletSelect
                          : ''
                      }
                    />
                  </Animated.View>
                  {!isFocused && !label.match('empty') && (
                    <Text
                      style={[
                        styles.navText,
                        {
                          color: Colors.WHITE,
                        },
                      ]}>
                      {label}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
};

export default memo(BottomTabContents);
const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    paddingVertical: 15,
    maxWidth: SIZES.container,
    width: '100%',
    // marginLeft: 'auto',
    // marginRight: 'auto',
    backgroundColor: 'transparent',
    justifyContent: 'space-around',
  },
  tabLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabItem: {
    // flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 60,
    backgroundColor: 'transparent',
    //borderRightWidth:1,
  },
  navText: {
    marginStart: 5,
    fontFamily: Fonts.Regular,
    fontSize: 12,
  },
});
