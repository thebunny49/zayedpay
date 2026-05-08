import EncryptedStorage from 'react-native-encrypted-storage';

const CUSTOM_NETWORKS_KEY = 'CUSTOM_NETWORKS_V1';

export async function getCustomNetworks() {
  try {
    const raw = await EncryptedStorage.getItem(CUSTOM_NETWORKS_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.log('e getCustomNetworks', e);
    return [];
  }
}

export async function saveCustomNetwork(network) {
  try {
    const list = await getCustomNetworks();
    const symbol = network?.currencySymbol?.toUpperCase?.() || '';
    const name = network?.currencyName?.toLowerCase?.() || '';
    const duplicate = list.find(
      item =>
        item?.currencySymbol?.toUpperCase?.() === symbol ||
        item?.currencyName?.toLowerCase?.() === name,
    );
    if (duplicate) {
      return {
        status: false,
        msg: 'Network already exists',
      };
    }

    const next = [...list, {...network, isCustomNetwork: true}];
    await EncryptedStorage.setItem(CUSTOM_NETWORKS_KEY, JSON.stringify(next));
    return {
      status: true,
      data: next,
    };
  } catch (e) {
    console.log('e saveCustomNetwork', e);
    return {
      status: false,
      msg: 'Unable to save network',
    };
  }
}
