/**
 * Injected EIP-1193 provider for the in-app DApp browser (MetaMask / Trust / EIP-6963 compatible).
 */
export function buildZayedPayProviderScript({
  address = '',
  chainIdHex = '0x1',
  networkId = '1',
  walletName = 'ZayedPay Wallet',
}) {
  const safeAddress = JSON.stringify(address);
  const safeChainId = JSON.stringify(chainIdHex);
  const safeNetworkId = JSON.stringify(String(networkId));
  const safeWalletName = JSON.stringify(walletName);

  return `
(function () {
  var WALLET_ADDRESS = ${safeAddress};
  var CHAIN_ID_HEX = ${safeChainId};
  var NETWORK_VERSION = ${safeNetworkId};
  var WALLET_NAME = ${safeWalletName};

  class ZayedPayProvider {
    constructor() {
      this.isZayedPay = true;
      this.isTrust = true;
      this.isMetaMask = true;
      this.selectedAddress = WALLET_ADDRESS || null;
      this.chainId = CHAIN_ID_HEX;
      this.networkVersion = NETWORK_VERSION;
      this._listeners = {};
    }

    _setAddress(addr) {
      this.selectedAddress = addr || null;
    }

    _accounts() {
      return this.selectedAddress ? [this.selectedAddress] : [];
    }

    _permissionsResult() {
      return [{
        parentCapability: 'eth_accounts',
        date: Date.now(),
        caveats: [{
          type: 'restrictReturnedAccounts',
          value: this._accounts(),
        }],
      }];
    }

    _emit(event, data) {
      (this._listeners[event] || []).forEach(function (fn) {
        try { fn(data); } catch (e) {}
      });
    }

    on(event, handler) {
      if (!event || typeof handler !== 'function') return;
      if (!this._listeners[event]) this._listeners[event] = [];
      this._listeners[event].push(handler);
    }

    removeListener(event, handler) {
      if (!this._listeners[event]) return;
      this._listeners[event] = this._listeners[event].filter(function (h) {
        return h !== handler;
      });
    }

    emit(event, data) {
      this._emit(event, data);
    }

    isConnected() {
      return !!this.selectedAddress;
    }

    enable() {
      return this.request({ method: 'eth_requestAccounts' });
    }

    async request(args) {
      var method = args && args.method;
      var params = (args && args.params) || [];

      if (method === 'eth_chainId') {
        return this.chainId;
      }
      if (method === 'net_version') {
        return this.networkVersion;
      }
      if (method === 'eth_accounts') {
        return this._accounts();
      }
      if (method === 'eth_requestAccounts') {
        return this._accounts();
      }
      if (method === 'wallet_requestPermissions') {
        return this._permissionsResult();
      }

      if (typeof window.__zayedpayCommunicateWithRN !== 'function') {
        throw { code: -32603, message: 'Wallet bridge not ready' };
      }
      return window.__zayedpayCommunicateWithRN({
        method: method,
        params: params,
        jsonrpc: '2.0',
      });
    }

    send(payload, callback) {
      var self = this;
      var req = typeof payload === 'string' ? { method: payload } : payload;
      this.request(req)
        .then(function (result) {
          callback(null, { id: req.id, jsonrpc: '2.0', result: result });
        })
        .catch(function (error) {
          callback(error, null);
        });
    }

    sendAsync(payload, callback) {
      this.send(payload, callback);
    }
  }

  var provider = new ZayedPayProvider();
  window.ethereum = provider;
  window.web3 = { currentProvider: provider };

  function announceEip6963() {
    try {
      var info = {
        uuid: 'a8f3c2e1-9b4d-4f6a-bc12-8e7d5f3a2b1c',
        name: WALLET_NAME,
        icon: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAzMiAzMiI+PHBhdGggZmlsbD0iIzAwNzg0NyIgZD0iTTE2IDJMMiAyOGgzMmwtMTQtMjZ6Ii8+PC9zdmc+',
        rdns: 'com.app.zayedpay',
      };
      window.dispatchEvent(
        new CustomEvent('eip6963:announceProvider', {
          detail: Object.freeze({ info: info, provider: provider }),
        }),
      );
    } catch (e) {}
  }

  announceEip6963();
  window.addEventListener('eip6963:requestProvider', announceEip6963);
  window.dispatchEvent(new Event('ethereum#initialized'));

  if (WALLET_ADDRESS) {
    provider.emit('connect', { chainId: CHAIN_ID_HEX });
    provider.emit('accountsChanged', [WALLET_ADDRESS]);
  }

  window.__zayedpayRnQueue = window.__zayedpayRnQueue || [];
  if (typeof window.__zayedpayCommunicateWithRN !== 'function') {
    window.__zayedpayCommunicateWithRN = function (payload) {
      return new Promise(function (resolve, reject) {
        window.__zayedpayRnQueue.push({ payload: payload, resolve: resolve, reject: reject });
      });
    };
  }

  window.__zayedpayInjected = true;
})();
true;
`;

}
