/**
 * @format
 */
import 'react-native-gesture-handler';
import '@walletconnect/react-native-compat';
import './shim';
import './app/localization/i18n';
import {startLanguageBootstrap} from './app/localization/languageBootstrap';

startLanguageBootstrap();
import {AppRegistry, LogBox, Text} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import 'react-native-get-random-values';
import {getRandomValues} from 'react-native-quick-crypto';
global.getRandomValues = getRandomValues;

if (Text.defaultProps == null) Text.defaultProps = {};
Text.defaultProps.allowFontScaling = false;

AppRegistry.registerComponent(appName, () => App);
LogBox.ignoreAllLogs(true);
