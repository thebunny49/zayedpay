import {Platform} from 'react-native';
import RNFS from 'react-native-fs';

let cachedScripts = null;
let loadPromise = null;

/** Load bundled web3 + ethers scripts (~3MB). Cached after first read. */
export async function loadDappScripts() {
  if (cachedScripts) {
    return cachedScripts;
  }
  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = (async () => {
    let web3JsContent = '';
    let ethersJsContent = '';

    if (Platform.OS === 'ios') {
      web3JsContent = await RNFS.readFile(
        `${RNFS.MainBundlePath}/web3.1.2.7.js`,
        'utf8',
      );
      ethersJsContent = await RNFS.readFile(
        `${RNFS.MainBundlePath}/ethers5.0.js`,
        'utf8',
      );
    } else {
      web3JsContent = await RNFS.readFileAssets('web3.1.2.7.js', 'utf8');
      ethersJsContent = await RNFS.readFileAssets('ethers5.0.js', 'utf8');
    }

    cachedScripts = {web3JsContent, ethersJsContent};
    return cachedScripts;
  })();

  try {
    return await loadPromise;
  } catch (e) {
    loadPromise = null;
    throw e;
  }
}

/** Warm cache in background (e.g. when app or tab navigator mounts). */
export function preloadDappScripts() {
  loadDappScripts().catch(() => {});
}
