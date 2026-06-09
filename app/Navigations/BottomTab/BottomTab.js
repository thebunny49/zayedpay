import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import React, {useContext, useEffect, useMemo} from 'react';
import {
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {useTranslation} from 'react-i18next';
import {Colors} from '../../Global/Theme/Colors';
import {Fonts} from '../../assets/Fonts/Fonts';
import themeContext from '../../Global/Theme/themeContext';
import {Images} from '../../assets/Images/Images';
import WalletHome from '../../Screens/Wallet/Pages/WalletHome';
import SettingsHome from '../../Screens/Settings/Pages/SettingsHome';
import Dapp from '../../Screens/Dapp/Pages/Dapp';
import SwapHome from '../../Screens/SwapScreens/SwapHome';
import {useSelector} from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Market from '../../Screens/Market';
import {useDirection} from '../../localization/DirectionProvider';
import {preloadDappScripts} from '../../Global/Helper/loadDappScripts';
import {isEvmMainnetWalletRow} from '../../config/Wallet/evmMainnetChains';
import {
  TAB_BAR_HEIGHT,
  TAB_BAR_HORIZONTAL_MARGIN,
  getTabBarBottomOffset,
} from './tabBarLayout';

const EmptyScreen = () => null;

const OptionLists = [
  {
    route: 'WalletHomeBottomTab',
    labelKey: 'tabs.wallet',
    selectedimage: Images?.walletSelect,
    nonimage: Images?.walletNon,
    component: WalletHome,
  },
  {
    route: 'DappHome',
    labelKey: 'tabs.dapp',
    selectedimage: Images?.layerSelect,
    nonimage: Images?.layerNon,
    component: Dapp,
  },
  {
    route: 'SwapHome',
    labelKey: 'tabs.swap',
    selectedimage: Images?.SwapSelect,
    nonimage: Images?.SwapNon,
    component: SwapHome,
    // component: EmptyScreen,
  },
  {
    route: 'Market',
    labelKey: 'tabs.market',
    selectedimage: Images?.MarketNon,
    nonimage: Images?.MarketNon,
    component: Market,
  },
  {
    route: 'SettingsHome',
    labelKey: 'tabs.settings',
    selectedimage: Images?.settingSelect,
    nonimage: Images?.settingNon,
    component: SettingsHome,
    // component: EmptyScreen,
  },
];

const OptionLists2 = [
  {
    route: 'WalletHomeBottomTab',
    labelKey: 'tabs.home',
    selectedimage: Images?.walletSelect,
    nonimage: Images?.walletNon,
    component: WalletHome,
  },
  {
    route: 'SettingsHome',
    labelKey: 'tabs.settings',
    selectedimage: Images?.settingSelect,
    nonimage: Images?.settingNon,
    component: SettingsHome,
  },
];

const Tab = createBottomTabNavigator();

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

const TabButton = props => {
  const {t} = useTranslation();
  const {writingDirection} = useDirection();
  const {item, onPress, accessibilityState} = props;
  const focused = accessibilityState.selected;
  const isCenterTab = item.route === 'SwapHome';
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

  const onPressIn = () => {
    scale.value = withSpring(0.9, {damping: 18, stiffness: 420});
  };

  const onPressOut = () => {
    scale.value = withSpring(1, {damping: 14, stiffness: 360});
  };

  return (
    <AnimatedTouchable
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      activeOpacity={1}
      style={[
        styles.container,
        isCenterTab ? styles.centerWrap : styles.normalWrap,
        animatedStyle,
      ]}>
      {isCenterTab ? (
        <LinearGradient
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          colors={['#0133A0', '#0459BA', '#0774CC', '#5BC4EB']}
          style={styles.centerButton}>
          <Image style={styles.centerIcon} source={focused ? Images?.SwapSelect : Images?.SwapNon} />
        </LinearGradient>
      ) : (
        <View style={styles.btn}>
          <Image
            style={[
              styles.icon,
              {
                tintColor: focused ? '#111827' : '#9CA3AF',
              },
            ]}
            source={focused ? item.selectedimage : item.nonimage}
          />
          <Text style={[styles.tabLabel, focused ? styles.tabLabelFocused : null, {writingDirection}]}>
            {t(item.labelKey)}
          </Text>
        </View>
      )}
    </AnimatedTouchable>
  );
};

export default function BottomTab() {
  const theme = useContext(themeContext);
  const insets = useSafeAreaInsets();
  const walletDetails = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );

  const filteredWallet = useMemo(
    () =>
      walletDetails?.[selectedWalletIndex]?.filter(isEvmMainnetWalletRow) || [],
    [walletDetails, selectedWalletIndex],
  );

  const {isRtl} = useDirection();

  const TabArr = useMemo(() => {
    const list = filteredWallet?.length > 0 ? OptionLists : OptionLists2;
    return isRtl ? [...list].reverse() : list;
  }, [filteredWallet?.length, isRtl]);

  useEffect(() => {
    preloadDappScripts();
  }, []);

  const isDark = theme.theme === 'dark';
  const pillBackground = isDark ? theme.PrimaryCardColor : '#FFFFFF';
  const pillBorder = isDark ? '#1F2937' : '#E6E9EF';

  const tabBarBottomOffset = getTabBarBottomOffset(insets);

  return (
    <View style={styles.safeArea}>
      <Tab.Navigator
        screenOptions={{
          tabBarHideOnKeyboard: true,
          headerShown: false,
          lazy: true,
          freezeOnBlur: true,
          animation: 'fade',
          animationDuration: Platform.OS === 'ios' ? 200 : 180,
          sceneContainerStyle: styles.sceneContainer,
          // Keep top/left/right safe-area for tab scenes; only bottom is custom-handled
          // by the floating pill tab bar offset.
          safeAreaInsets: {
            top: insets.top,
            left: insets.left,
            right: insets.right,
            bottom: 0,
          },
          tabBarStyle: {
            position: 'absolute',
            left: TAB_BAR_HORIZONTAL_MARGIN,
            right: TAB_BAR_HORIZONTAL_MARGIN,
            bottom: tabBarBottomOffset,
            height: TAB_BAR_HEIGHT,
            backgroundColor: 'transparent',
            borderTopWidth: 0,
            paddingHorizontal: 4,
            paddingTop: 6,
            paddingBottom: 6,
            elevation: 0,
            shadowOpacity: 0,
          },
          tabBarBackground: () => (
            <View
              style={[
                styles.tabBarPill,
                {
                  backgroundColor: pillBackground,
                  borderColor: pillBorder,
                },
              ]}
            />
          ),
        }}>
        {TabArr.map((item, index) => {
          return (
            <Tab.Screen
              key={index}
              name={item.route}
              component={item.component}
              options={{
                tabBarShowLabel: false,
                tabBarButton: props => (
                  <TabButton {...props} item={item} index={index} />
                ),
              }}
            />
          );
        })}
      </Tab.Navigator>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  sceneContainer: {
    backgroundColor: 'transparent',
  },
  tabBarPill: {
    flex: 1,
    borderRadius: 26,
    borderWidth: 1,
    shadowColor: '#1F2937',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 6},
    elevation: 4,
    overflow: 'hidden',
  },
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  normalWrap: {
    marginTop: 0,
  },
  centerWrap: {
    marginTop: -28,
  },
  btn: {
    alignItems: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    height: 20,
    width: 20,
    resizeMode: 'contain',
  },
  tabLabel: {
    marginTop: 3,
    fontFamily: Fonts.Medium,
    fontSize: 10,
    color: '#9CA3AF',
  },
  tabLabelFocused: {
    color: '#111827',
  },
  centerButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1F2937',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 4},
    elevation: 4,
  },
  centerIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
    tintColor: Colors.WHITE,
  },
});
