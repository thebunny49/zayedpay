import {BNB_JS_CONTENT, DAPP_WEB, ETHER_JS_CONTENT} from './types';

//for save
export const dappWeb = item => ({
  type: DAPP_WEB,
  data: item,
});

//script content
export const BNBContent = item => ({
  type: BNB_JS_CONTENT,
  data: item,
});

export const ETHContent = item => ({
  type: ETHER_JS_CONTENT,
  data: item,
});
