import EncryptedStorage from 'react-native-encrypted-storage';
import {
  buildCustomNetworkEvmType,
  isCustomNetworkEvmType,
} from '../config/Wallet/networkResolver';

const CUSTOM_NETWORKS_KEY = 'CUSTOM_NETWORKS_V2';
const CUSTOM_NETWORKS_KEY_LEGACY = 'CUSTOM_NETWORKS_V1';

function normalizeNetwork(raw) {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const chainId = parseInt(raw.chainId, 10);
  const currencyName = String(raw.currencyName || '').trim();
  const currencySymbol = String(raw.currencySymbol || '')
    .trim()
    .toUpperCase();
  const rpcUrl = String(raw.rpcUrl || '').trim();
  if (!currencyName || !currencySymbol || !rpcUrl) {
    return null;
  }

  let evmType = raw.evmType;
  if (!isCustomNetworkEvmType(evmType)) {
    if (Number.isFinite(chainId) && chainId > 0) {
      evmType = buildCustomNetworkEvmType(chainId);
    } else {
      const slug = currencyName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase();
      evmType = `CNET_LEGACY_${slug || Date.now()}`;
    }
  }

  return {
    currencyName,
    currencySymbol,
    tokenType: raw.tokenType === 'BEP20' ? 'BEP20' : 'ERC20',
    evmType,
    chainId: Number.isFinite(chainId) && chainId > 0 ? chainId : undefined,
    rpcUrl,
    explorerURL: String(raw.explorerURL || '').trim(),
    curApiUrl: String(raw.curApiUrl || '').trim(),
    tokenApiUrl: String(raw.tokenApiUrl || '').trim(),
    isTestnet: raw.isTestnet !== false,
    isCustomNetwork: true,
    imgUrl: raw.imgUrl || '',
  };
}

async function loadStoredNetworks() {
  let raw = await EncryptedStorage.getItem(CUSTOM_NETWORKS_KEY);
  if (!raw) {
    raw = await EncryptedStorage.getItem(CUSTOM_NETWORKS_KEY_LEGACY);
    if (raw) {
      await EncryptedStorage.setItem(CUSTOM_NETWORKS_KEY, raw);
    }
  }
  if (!raw) {
    return [];
  }
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed.map(normalizeNetwork).filter(Boolean);
}

export async function getCustomNetworks() {
  try {
    return await loadStoredNetworks();
  } catch (e) {
    console.log('e getCustomNetworks', e);
    return [];
  }
}

export async function saveCustomNetwork(network) {
  try {
    const normalized = normalizeNetwork(network);
    if (!normalized) {
      return {
        status: false,
        msg: 'Please fill network name, symbol, chain ID, and RPC URL',
      };
    }

    const list = await getCustomNetworks();
    const nameKey = normalized.currencyName.toLowerCase();
    const duplicate = list.find(
      item =>
        item?.currencyName?.toLowerCase() === nameKey ||
        item?.evmType === normalized.evmType,
    );
    if (duplicate) {
      return {
        status: false,
        msg: 'Network already exists',
      };
    }

    const next = [...list, normalized];
    await EncryptedStorage.setItem(CUSTOM_NETWORKS_KEY, JSON.stringify(next));
    return {
      status: true,
      data: next,
      network: normalized,
    };
  } catch (e) {
    console.log('e saveCustomNetwork', e);
    return {
      status: false,
      msg: 'Unable to save network',
    };
  }
}
