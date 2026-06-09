import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {defaultStackScreenOptions, getScreenTransitionOptions} from './Animations';
import withAppScreen from './withAppScreen';
//Screens
import {
  ValidatePhrase,
  CopyPharse,
  CopyPharse2,
  ImportWallet,
  ImportWallet2,
  ImportWalletTab,
  ImportMultiCoinWallet,
  ImportWithPharse,
  ImportWithPrivateKey,
  WalletList,
  CreateWallet,
  CreateWallet2,
  ShowWalletDetails,
  ReceiveList,
  SendList,
  ShowWalletPhrase,
  ShowWalletPrivateKey,
  TokenList,
  WalletHistory,
  WalletActivity,
  WalletHistoryWebView,
  WalletReceive,
  WalletSend,
  AddCustomToken,
  ConfirmTransfer,
  TransactionStatus,
  WalletAddressList,
  WalletConnect,
  ConnectedSessions,
  WalletHome,
  SearchAll,
  TransakPay,
} from '../Screens/Wallet';
import {
  SetPasscode,
  VerifyPasscode,
  EnterPasscode,
  EnterPasscodeForSend,
  DisablePasscode,
  BiometricScreen,
  EnterPasscodePhrase,
  EnterPrivateKey,
  SecurityHome,
  VerifyPasscodeAfterCreate,
  SetPasscodeAfterCreate,
} from '../Screens/Security';
import Dapp from '../Screens/Dapp/Pages/Dapp';
import ShowCatagory from '../Screens/Dapp/Pages/ShowCatagory';
//Components
import BottomTab from './BottomTab/BottomTab';
import Splash from '../Screens/Startup/Pages/Splash';
import Onboarding from '../Screens/Startup/Pages/Onboarding';
import Logout from '../Screens/Startup/Pages/Logout';
import {
  AboutUs,
  ConnectOwnWallet,
  SelectFiatCurrency,
  SettingsHome,
  Support,
} from '../Screens/Settings';
import AppScanner from '../Global/Components/AppScanner';
import Onboarding2 from '../Screens/Startup/Pages/Onborading2';
import SwapHome from '../Screens/SwapScreens/SwapHome';
import Staking from '../Screens/Staking/Staking';
import StakingOverview from '../Screens/Staking/StakingOverview';
import {
  TokenStakingHome,
  TokenStake,
  TokenStakePositions,
} from '../Modules/TokenStaking';

const RootStack = createNativeStackNavigator();

const getWeb3BrowserScreen = () => {
  const module = require('../Screens/Dapp/Pages/Web3Browser');
  return module?.default || module;
};

/** Some screens are intentionally edge-to-edge. */
const FULL_BLEED_SCREENS = new Set([
  'Splash',
  'Logout',
  'Onboarding',
  'Onboarding2',
  'Web3Browser',
]);

const stackScreen = (name, component, options = {}) => {
  const {safeArea, ...screenOptions} = options;
  // Root cause fix:
  // Auto-wrapping every screen with SafeAreaView caused double top insets
  // on screens that already manage header/safe-area spacing themselves.
  // Keep safe-area wrapping opt-in per screen.
  const safeAreaConfigured = safeArea === true || typeof safeArea === 'object';
  const useSafeArea =
    safeAreaConfigured && !FULL_BLEED_SCREENS.has(name);
  const resolvedComponent = useSafeArea
    ? withAppScreen(component, typeof safeArea === 'object' ? safeArea : undefined)
    : component;

  return (
    <RootStack.Screen
      key={name}
      name={name}
      component={resolvedComponent}
      options={{...getScreenTransitionOptions(name), ...screenOptions}}
    />
  );
};

const StackNavigator = () => {
  return (
    <RootStack.Navigator
      screenOptions={defaultStackScreenOptions}
      initialRouteName="Splash">
      {stackScreen('Splash', Splash)}
      {stackScreen('Logout', Logout)}

      {stackScreen('Onboarding', Onboarding)}
      {stackScreen('Onboarding2', Onboarding2)}
      {stackScreen('CopyPharse', CopyPharse)}
      {stackScreen('CopyPharse2', CopyPharse2)}
      {stackScreen('ValidatePhrase', ValidatePhrase)}
      {stackScreen('ImportWallet', ImportWallet)}
      {stackScreen('ImportWallet2', ImportWallet2)}
      {stackScreen('ImportWalletTab', ImportWalletTab)}
      {stackScreen('ImportMultiCoinWallet', ImportMultiCoinWallet)}
      {stackScreen('ImportWithPharse', ImportWithPharse)}
      {stackScreen('ImportWithPrivateKey', ImportWithPrivateKey)}
      {stackScreen('WalletList', WalletList)}
      {stackScreen('CreateWallet', CreateWallet)}
      {stackScreen('CreateWallet2', CreateWallet2)}

      {stackScreen('Dapp', Dapp)}
      <RootStack.Screen
        name="Web3Browser"
        getComponent={getWeb3BrowserScreen}
        options={getScreenTransitionOptions('Web3Browser')}
      />
      {stackScreen('ShowCatagory', ShowCatagory)}

      {stackScreen('ShowWalletDetails', ShowWalletDetails)}
      {stackScreen('ShowWalletPrivateKey', ShowWalletPrivateKey)}
      {stackScreen('ShowWalletPhrase', ShowWalletPhrase)}

      {stackScreen('ReceiveList', ReceiveList)}
      {stackScreen('SendList', SendList)}
      {stackScreen('WalletReceive', WalletReceive)}
      {stackScreen('WalletHistory', WalletHistory)}
      {stackScreen('WalletActivity', WalletActivity)}
      {stackScreen('WalletAddressList', WalletAddressList)}

      {stackScreen('WalletHistoryWebView', WalletHistoryWebView)}
      {stackScreen('TokenList', TokenList)}
      {stackScreen('WalletSend', WalletSend)}
      {stackScreen('ConfirmTransfer', ConfirmTransfer)}
      {stackScreen('TransactionStatus', TransactionStatus)}
      {stackScreen('AddCustomToken', AddCustomToken)}
      {stackScreen('WalletConnect', WalletConnect)}
      {stackScreen('ConnectedSessions', ConnectedSessions)}
      {stackScreen('SearchAll', SearchAll)}
      {stackScreen('TransakPay', TransakPay)}

      {stackScreen('SetPasscode', SetPasscode)}
      {stackScreen('SetPasscodeAfterCreate', SetPasscodeAfterCreate)}
      {stackScreen('VerifyPasscode', VerifyPasscode)}
      {stackScreen('VerifyPasscodeAfterCreate', VerifyPasscodeAfterCreate)}

      {stackScreen('EnterPasscode', EnterPasscode)}
      {stackScreen('EnterPasscodeForSend', EnterPasscodeForSend)}
      {stackScreen('SecurityHome', SecurityHome)}
      {stackScreen('DisablePasscode', DisablePasscode)}
      {stackScreen('DisablePasscodeAfterCreate', DisablePasscode)}
      {stackScreen('BiometricScreen', BiometricScreen)}
      {stackScreen('EnterPasscodePhrase', EnterPasscodePhrase)}
      {stackScreen('EnterPrivateKey', EnterPrivateKey)}

      {stackScreen('SettingsHome', SettingsHome)}
      {stackScreen('Support', Support)}
      {stackScreen('SelectFiatCurrency', SelectFiatCurrency)}
      {stackScreen('AboutUs', AboutUs)}
      {stackScreen('ConnectOwnWallet', ConnectOwnWallet)}
      {stackScreen('AppScanner', AppScanner)}

      {stackScreen('WalletHome', BottomTab, {safeArea: false})}
      {stackScreen('SwapHome', SwapHome)}
      {stackScreen('Staking', Staking)}
      {stackScreen('StakingOverview', StakingOverview)}
      {stackScreen('TokenStakingHome', TokenStakingHome)}
      {stackScreen('TokenStake', TokenStake)}
      {stackScreen('TokenStakePositions', TokenStakePositions)}
    </RootStack.Navigator>
  );
};
export default StackNavigator;