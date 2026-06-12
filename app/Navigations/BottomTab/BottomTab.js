import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import React, {useEffect, useMemo} from 'react';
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
import {Images} from '../../assets/Images/Images';
import WalletHome from '../../Screens/Wallet/Pages/WalletHome';
import SettingsHome from '../../Screens/Settings/Pages/SettingsHome';
import Dapp from '../../Screens/Dapp/Pages/Dapp';
import SwapHome from '../../Screens/SwapScreens/SwapHome';
import {useSelector} from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import Market from '../../Screens/Market';
import {useDirection} from '../../localization/DirectionProvider';
import {preloadDappScripts} from '../../Global/Helper/loadDappScripts';
import {prefetchDappData} from '../../Global/Helper/dappDataHelpers';
import {prefetchMarketList} from '../../Screens/Market/marketDataHelpers';
import {setupStore} from '../../Redux/store';
import {
  TAB_BAR_HEIGHT,
  TAB_BAR_BOTTOM_MARGIN,
  TAB_BAR_HORIZONTAL_MARGIN,
} from './tabBarLayout';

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
    // labelKey: 'tabs.swap',
    selectedimage: Images?.SwapSelect,
    nonimage: Images?.SwapNon,
    component: SwapHome,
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
const TAB_BAR_TOP_PADDING = 10;
const TAB_BAR_BOTTOM_PADDING = 10;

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
    scale.value = withSpring(0.92, {damping: 18, stiffness: 420});
  };

  const onPressOut = () => {
    scale.value = withSpring(1, {damping: 14, stiffness: 360});
  };

  if (isCenterTab) {
    return (
      <AnimatedTouchable
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
        style={[styles.container, styles.centerWrap, animatedStyle]}>
        <View style={styles.centerOuterRing}>
          <LinearGradient
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            colors={['#0133A0', '#0459BA', '#0774CC', '#5BC4EB']}
            style={styles.centerButton}>
            <Image
              style={styles.centerIcon}
              source={focused ? Images?.SwapSelect : Images?.SwapNon}
            />
          </LinearGradient>
        </View>
        <Text
          style={[
            styles.centerLabel,
            focused ? styles.tabLabelFocused : null,
            {writingDirection},
          ]}>
          {t(item.labelKey)}
        </Text>
      </AnimatedTouchable>
    );
  }

  return (
    <AnimatedTouchable
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      activeOpacity={1}
      style={[styles.container, styles.normalWrap, animatedStyle]}>
      <View style={styles.tabSlot}>
        {focused ? (
          <LinearGradient
            colors={['#E8F2FF', '#F0F7FF']}
            start={{x: 0, y: 0.5}}
            end={{x: 1, y: 0.5}}
            style={styles.activePill}
          />
        ) : null}
        <View style={styles.btn}>
          <Image
            style={[
              styles.icon,
              {tintColor: focused ? Colors.PRIMARY : '#94A3B8'},
            ]}
            source={focused ? item.selectedimage : item.nonimage}
          />
          <Text
            style={[
              styles.tabLabel,
              focused ? styles.tabLabelFocused : null,
              {writingDirection},
            ]}>
            {t(item.labelKey)}
          </Text>
        </View>
      </View>
    </AnimatedTouchable>
  );
};

export default function BottomTab() {
  const walletDetails = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );

  const filteredWallet = useMemo(
    () =>
      walletDetails?.[selectedWalletIndex]?.filter(
        item => item?.currencySymbol == 'ETH' || item?.currencySymbol == 'BNB',
      ) || [],
    [walletDetails, selectedWalletIndex],
  );

  const {isRtl} = useDirection();

  const TabArr = useMemo(() => {
    const list = filteredWallet?.length > 0 ? OptionLists : OptionLists2;
    return isRtl ? [...list].reverse() : list;
  }, [filteredWallet?.length, isRtl]);

  useEffect(() => {
    preloadDappScripts();
    prefetchDappData(setupStore.dispatch, setupStore.getState);
    prefetchMarketList(setupStore.dispatch, setupStore.getState);
  }, []);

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
          tabBarStyle: {
            position: 'absolute',
            height: TAB_BAR_HEIGHT,
            backgroundColor: '#FFFFFF',
            borderTopWidth: 0,
            paddingHorizontal: TAB_BAR_HORIZONTAL_MARGIN,
            paddingTop: TAB_BAR_TOP_PADDING,
            paddingBottom: TAB_BAR_BOTTOM_PADDING,
            marginHorizontal: TAB_BAR_HORIZONTAL_MARGIN,
            marginBottom: TAB_BAR_BOTTOM_MARGIN,
            borderRadius: 28,
            borderWidth: 1,
            borderColor: '#E2E8F0',
            shadowColor: '#0F172A',
            shadowOpacity: 0.08,
            shadowRadius: 16,
            shadowOffset: {width: 0, height: 8},
            elevation: 8,
          },
        }}>
        {TabArr.map((item, index) => (
          <Tab.Screen
            key={item.route}
            name={item.route}
            component={item.component}
            options={{
              tabBarShowLabel: false,
              tabBarButton: props => (
                <TabButton {...props} item={item} index={index} />
              ),
            }}
          />
        ))}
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
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  normalWrap: {
    marginTop: 0,
  },
  centerWrap: {
    marginTop: -22,
  },
  tabSlot: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 56,
    minHeight: 52,
  },
  activePill: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 14,
  },
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  icon: {
    height: 22,
    width: 22,
    resizeMode: 'contain',
  },
  tabLabel: {
    marginTop: 4,
    fontFamily: Fonts.Medium,
    fontSize: 10,
    color: '#94A3B8',
  },
  tabLabelFocused: {
    color: Colors.PRIMARY,
    fontFamily: Fonts.semiBold,
  },
  centerOuterRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#0459BA',
    shadowOpacity: 0.22,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 4},
    elevation: 6,
  },
  centerButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerIcon: {
    width: 22,
    height: 22,
    resizeMode: 'contain',
    tintColor: Colors.WHITE,
  },
  centerLabel: {
    marginTop: 4,
    fontFamily: Fonts.Medium,
    fontSize: 10,
    color: '#94A3B8',
  },
});
