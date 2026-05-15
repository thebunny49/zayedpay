const path = require('path');
const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
const exclusionList = require('metro-config/src/defaults/exclusionList');

const defaultConfig = getDefaultConfig(__dirname);
const {assetExts, sourceExts} = defaultConfig.resolver;

const escapeForRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const createBlockedPathRegex = relativePath => {
  const absolutePath = path.resolve(__dirname, relativePath);
  const escapedPath = escapeForRegex(absolutePath).replace(/\\\\/g, '[/\\\\]');
  return new RegExp(`^${escapedPath}([/\\\\].*)?$`);
};

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  // OneDrive / cloud-synced folders can make Metro watcher startup unstable on
  // Windows. Use Node file crawling instead of Watchman.
  useWatchman: false,
  transformer: {
    babelTransformerPath: require.resolve('react-native-svg-transformer'),
  },
  resolver: {
    assetExts: assetExts.filter(ext => ext !== 'svg'),
    sourceExts: [...sourceExts, 'svg'],
    // Ignore noisy native build outputs so Metro starts watch mode faster.
    blockList: exclusionList([
      createBlockedPathRegex('android/.gradle'),
      createBlockedPathRegex('android/app/build'),
      createBlockedPathRegex('node_modules/@react-native/gradle-plugin/.gradle'),
      createBlockedPathRegex('node_modules/react-native-quick-crypto/android/build'),
      createBlockedPathRegex('node_modules/react-native-quick-crypto/android/.cxx'),
      createBlockedPathRegex('node_modules/react-native-reanimated/android/build'),
      createBlockedPathRegex('node_modules/react-native-reanimated/android/.cxx'),
    ]),
  },
};

module.exports = mergeConfig(defaultConfig, config);
