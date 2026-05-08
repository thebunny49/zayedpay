if (typeof __dirname === 'undefined') global.__dirname = '/';
if (typeof __filename === 'undefined') global.__filename = '';
if (typeof process === 'undefined') {
  global.process = require('process');
} else {
  const bProcess = require('process');
  for (var p in bProcess) {
    if (!(p in process)) {
      process[p] = bProcess[p];
    }
  }
}

process.browser = false;
if (typeof Buffer === 'undefined') global.Buffer = require('buffer').Buffer;

// Use pure-JS base64 codecs to avoid recursive atob/btoa implementations
// from third-party compat layers (Hermes + RN buffer aliases can recurse).
const BASE64_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';

function safeAtob(input) {
  const str = String(input || '').replace(/[\t\n\f\r ]+/g, '');
  if (str.length % 4 === 1) {
    throw new Error('InvalidCharacterError');
  }
  let output = '';
  let bc = 0;
  let bs;
  let buffer;
  let idx = 0;
  while ((buffer = str.charAt(idx++))) {
    const charIndex = BASE64_CHARS.indexOf(buffer);
    if (charIndex === -1) {
      continue;
    }
    bs = bc % 4 ? bs * 64 + charIndex : charIndex;
    if (bc++ % 4) {
      output += String.fromCharCode((255 & (bs >> ((-2 * bc) & 6))));
    }
  }
  return output;
}

function safeBtoa(input) {
  const str = String(input || '');
  let output = '';
  let i = 0;
  while (i < str.length) {
    const c1 = str.charCodeAt(i++) & 0xff;
    const c2 = i < str.length ? str.charCodeAt(i++) & 0xff : NaN;
    const c3 = i < str.length ? str.charCodeAt(i++) & 0xff : NaN;

    const e1 = c1 >> 2;
    const e2 = ((c1 & 3) << 4) | (isNaN(c2) ? 0 : c2 >> 4);
    const e3 = isNaN(c2) ? 64 : (((c2 & 15) << 2) | (isNaN(c3) ? 0 : c3 >> 6));
    const e4 = isNaN(c3) ? 64 : (c3 & 63);
    output +=
      BASE64_CHARS.charAt(e1) +
      BASE64_CHARS.charAt(e2) +
      BASE64_CHARS.charAt(e3) +
      BASE64_CHARS.charAt(e4);
  }
  return output;
}

global.atob = safeAtob;
global.btoa = safeBtoa;

// global.location = global.location || { port: 80 }
const isDev = typeof __DEV__ === 'boolean' && __DEV__;
// process.env['NODE_ENV'] = isDev ? 'development' : 'production'
if (typeof localStorage !== 'undefined') {
  localStorage.debug = isDev ? '*' : '';
}

// If using the crypto shim, uncomment the following line to ensure
// crypto is loaded first, so it can populate global.crypto
// require('crypto')

// Hermes / RN: some Web3 & WebView paths expect these (browser-style globals).
if (typeof global.base64ToArrayBuffer !== 'function') {
  global.base64ToArrayBuffer = function (base64) {
    const clean = String(base64 || '').replace(/\s/g, '');
    const binary = safeAtob(clean);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  };
}
if (typeof global.arrayBufferToBase64 !== 'function') {
  global.arrayBufferToBase64 = function (buffer) {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return safeBtoa(binary);
  };
}
