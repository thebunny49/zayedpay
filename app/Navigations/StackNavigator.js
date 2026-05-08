import React from 'react';
import {ScreenTransactions} from './Animations';
import {createStackNavigator} from '@react-navigation/stack';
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
  SelectFiatCurrency,
  SettingsHome,
  Support,
} from '../Screens/Settings';
import AppScanner from '../Global/Components/AppScanner';
import Onboarding2 from '../Screens/Startup/Pages/Onborading2';
import SwapHome from '../Screens/SwapScreens/SwapHome';
import Staking from '../Screens/Staking/Staking';
import StakingOverview from '../Screens/Staking/StakingOverview';

const RootStack = createStackNavigator();
const getWeb3BrowserScreen = () => {
  const module = require('../Screens/Dapp/Pages/Web3Browser');
  return module?.default || module;
};

const StackNavigator = props => {
  return (
    <RootStack.Navigator
      detachInactiveScreens={true}
      screenOptions={ScreenTransactions}
      initialRouteName={'Splash'}>
      {/* initial screens */}
      <RootStack.Screen name={'Splash'} component={Splash} />
      <RootStack.Screen name={'Logout'} component={Logout} />

      <RootStack.Screen name={'Onboarding'} component={Onboarding} />
      <RootStack.Screen name={'Onboarding2'} component={Onboarding2} />
      {/* wallet screens */}
      <RootStack.Screen name={'CopyPharse'} component={CopyPharse} />
      <RootStack.Screen name={'CopyPharse2'} component={CopyPharse2} />
      <RootStack.Screen name={'ValidatePhrase'} component={ValidatePhrase} />
      <RootStack.Screen name={'ImportWallet'} component={ImportWallet} />
      <RootStack.Screen name={'ImportWallet2'} component={ImportWallet2} />
      <RootStack.Screen name={'ImportWalletTab'} component={ImportWalletTab} />
      <RootStack.Screen
        name={'ImportMultiCoinWallet'}
        component={ImportMultiCoinWallet}
      />
      <RootStack.Screen
        name={'ImportWithPharse'}
        component={ImportWithPharse}
      />
      <RootStack.Screen
        name={'ImportWithPrivateKey'}
        component={ImportWithPrivateKey}
      />
      <RootStack.Screen name={'WalletList'} component={WalletList} />
      <RootStack.Screen name={'CreateWallet'} component={CreateWallet} />
      <RootStack.Screen name={'CreateWallet2'} component={CreateWallet2} />

      <RootStack.Screen name={'Dapp'} component={Dapp} />
      <RootStack.Screen
        name={'Web3Browser'}
        getComponent={getWeb3BrowserScreen}
      />
      <RootStack.Screen name={'ShowCatagory'} component={ShowCatagory} />

      <RootStack.Screen
        name={'ShowWalletDetails'}
        component={ShowWalletDetails}
      />
      <RootStack.Screen
        name={'ShowWalletPrivateKey'}
        component={ShowWalletPrivateKey}
      />
      <RootStack.Screen
        name={'ShowWalletPhrase'}
        component={ShowWalletPhrase}
      />

      <RootStack.Screen name={'ReceiveList'} component={ReceiveList} />
      <RootStack.Screen name={'SendList'} component={SendList} />
      <RootStack.Screen name={'WalletReceive'} component={WalletReceive} />
      <RootStack.Screen name={'WalletHistory'} component={WalletHistory} />
      <RootStack.Screen
        name={'WalletAddressList'}
        component={WalletAddressList}
      />

      <RootStack.Screen
        name={'WalletHistoryWebView'}
        component={WalletHistoryWebView}
      />
      <RootStack.Screen name={'TokenList'} component={TokenList} />
      <RootStack.Screen name={'WalletSend'} component={WalletSend} />
      <RootStack.Screen name={'ConfirmTransfer'} component={ConfirmTransfer} />
      <RootStack.Screen
        name={'TransactionStatus'}
        component={TransactionStatus}
      />
      <RootStack.Screen name={'AddCustomToken'} component={AddCustomToken} />
      <RootStack.Screen name={'WalletConnect'} component={WalletConnect} />
      <RootStack.Screen
        name={'ConnectedSessions'}
        component={ConnectedSessions}
      />
      <RootStack.Screen name={'SearchAll'} component={SearchAll} />
      <RootStack.Screen name={'TransakPay'} component={TransakPay} />
      {/* security screens */}
      <RootStack.Screen name={'SetPasscode'} component={SetPasscode} />
      <RootStack.Screen
        name={'SetPasscodeAfterCreate'}
        component={SetPasscodeAfterCreate}
      />
      <RootStack.Screen name={'VerifyPasscode'} component={VerifyPasscode} />
      <RootStack.Screen
        name={'VerifyPasscodeAfterCreate'}
        component={VerifyPasscodeAfterCreate}
      />

      <RootStack.Screen name={'EnterPasscode'} component={EnterPasscode} />
      <RootStack.Screen
        name={'EnterPasscodeForSend'}
        component={EnterPasscodeForSend}
      />
      <RootStack.Screen name={'SecurityHome'} component={SecurityHome} />
      <RootStack.Screen name={'DisablePasscode'} component={DisablePasscode} />
      <RootStack.Screen
        name={'DisablePasscodeAfterCreate'}
        component={DisablePasscode}
      />
      <RootStack.Screen name={'BiometricScreen'} component={BiometricScreen} />
      <RootStack.Screen
        name={'EnterPasscodePhrase'}
        component={EnterPasscodePhrase}
      />
      <RootStack.Screen name={'EnterPrivateKey'} component={EnterPrivateKey} />

      {/* setting screens */}
      <RootStack.Screen name={'SettingsHome'} component={SettingsHome} />
      <RootStack.Screen name={'Support'} component={Support} />
      <RootStack.Screen
        name={'SelectFiatCurrency'}
        component={SelectFiatCurrency}
      />
      <RootStack.Screen name={'AboutUs'} component={AboutUs} />
      {/* common screens */}
      <RootStack.Screen name={'AppScanner'} component={AppScanner} />

      {/* bottom tab */}
      <RootStack.Screen name={'WalletHome'} component={BottomTab} />
      <RootStack.Screen name={'SwapHome'} component={SwapHome} />
      <RootStack.Screen name={'Staking'} component={Staking} />
      <RootStack.Screen name={'StakingOverview'} component={StakingOverview} />
    </RootStack.Navigator>
  );
};
export default StackNavigator;
