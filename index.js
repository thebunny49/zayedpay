/**
 * @format
 */
import '@walletconnect/react-native-compat';
import {AppRegistry, LogBox, Text} from 'react-native';
import App from './App';
import './shim';
import {name as appName} from './app.json';
import 'react-native-get-random-values';
import {getRandomValues} from 'react-native-quick-crypto';
global.getRandomValues = getRandomValues;
import '@ethersproject/shims';

if (Text.defaultProps == null) Text.defaultProps = {};
Text.defaultProps.allowFontScaling = false;

AppRegistry.registerComponent(appName, () => App);
LogBox.ignoreAllLogs(true);
