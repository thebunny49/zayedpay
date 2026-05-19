import {Platform} from 'react-native';
import RNFS from 'react-native-fs';

/** Load bundled web3 + ethers scripts for the in-app DApp browser. */
export async function loadDappScripts() {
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

  return {web3JsContent, ethersJsContent};
}
