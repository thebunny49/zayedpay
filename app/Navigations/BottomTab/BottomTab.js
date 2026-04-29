import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import React, {useContext, useEffect, useRef} from 'react';
import {
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon, {AppIcons} from '../../Global/Components/AppIcons';
import {Colors} from '../../Global/Theme/Colors';
import * as Animatable from 'react-native-animatable';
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

const EmptyScreen = () => null;

const OptionLists = [
  {
    route: 'WalletHomeBottomTab',
    label: 'Wallet',
    selectedimage: Images?.walletSelect,
    nonimage: Images?.walletNon,
    component: WalletHome,
  },
  {
    route: 'DappHome',
    label: 'Dapp',
    selectedimage: Images?.layerSelect,
    nonimage: Images?.layerNon,
    component: Dapp,
  },
  {
    route: 'SwapHome',
    label: 'FX Swap',
    selectedimage: Images?.SwapSelect,
    nonimage: Images?.SwapNon,
    // component: SwapHome,
    component: EmptyScreen,
  },
  {
    route: 'Market',
    label: 'Market',
    selectedimage: Images?.SwapSelect,
    nonimage: Images?.SwapNon,
    component: Market,
  },
  {
    route: 'SettingsHome',
    label: 'Settings',
    selectedimage: Images?.settingSelect,
    nonimage: Images?.settingNon,
    // component: SettingsHome,
    component: EmptyScreen,
  },
];

const OptionLists2 = [
  {
    route: 'WalletHomeBottomTab',
    label: 'Home',
    selectedimage: Images?.walletSelect,
    nonimage: Images?.walletNon,
    component: WalletHome,
  },
  {
    route: 'SettingsHome',
    label: 'Settings',
    selectedimage: Images?.settingSelect,
    nonimage: Images?.settingNon,
    component: SettingsHome,
  },
];

const Tab = createBottomTabNavigator();

const TabButton = props => {
  const {item, index, onPress, accessibilityState} = props;
  const focused = accessibilityState.selected;
  const isCenterTab = item.route === 'SwapHome';

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      style={[styles.container, isCenterTab ? styles.centerWrap : styles.normalWrap]}>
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
            style={[styles.icon, focused ? styles.iconFocused : null]}
            source={
              index === 0
                ? focused
                  ? Images?.walletSelect
                  : Images?.walletNon
                : index === 1
                ? focused
                  ? Images?.layerSelect
                  : Images?.layerNon
                : focused
                ? Images?.settingSelect
                : Images?.settingNon
            }
          />
          <Text style={[styles.tabLabel, focused ? styles.tabLabelFocused : null]}>
            {item.label}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default function BottomTab() {
  const theme = useContext(themeContext);
  const insets = useSafeAreaInsets();
  const walletDetails = useSelector(state => state.walletReducer.walletList);
  const selectedWalletIndex = useSelector(
    state => state.walletIndexReducer.index,
  );

  const filteredWallet = walletDetails[selectedWalletIndex]?.filter(
    (item, index) => {
      if (item?.currencySymbol == 'ETH' || item?.currencySymbol == 'BNB') {
        return item;
      }
    },
  );

  const TabArr = filteredWallet?.length > 0 ? OptionLists : OptionLists2;

  return (
    <SafeAreaView style={{flex: 1}}>
      <Tab.Navigator
        screenOptions={{
          tabBarHideOnKeyboard: true,
          headerShown: false,
          tabBarStyle: {
            height: 74 + insets.bottom,
            backgroundColor: '#F4F6FA',
            borderTopWidth: 0,
            paddingHorizontal: 14,
            paddingTop: 8,
            paddingBottom: 8 + insets.bottom,
            marginHorizontal: 14,
            marginBottom: 8,
            borderRadius: 26,
            borderWidth: 1,
            borderColor: '#E6E9EF',
            shadowColor: '#1F2937',
            shadowOpacity: 0.06,
            shadowRadius: 10,
            shadowOffset: {width: 0, height: 6},
            elevation: 4,
          },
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  normalWrap: {
    marginTop: 0,
  },
  centerWrap: {
    marginTop: -34,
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
  iconFocused: {
    tintColor: '#2A8FE8',
  },
  tabLabel: {
    marginTop: 3,
    fontFamily: Fonts.Medium,
    fontSize: 10,
    color: '#9AA3B2',
  },
  tabLabelFocused: {
    color: '#2A8FE8',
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
