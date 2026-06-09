import {WalletConstants} from '../Wallet/WalletConstants';
import {getCustomNetworks} from '../../BlockChainActions/NetworkStore';
import {BNB_SWAP_NETWORK_KEYS} from './bnbSwapConfig';
import {buildBnbSwapTokenList} from './buildBnbSwapTokenList';
import {POLYGON_SWAP_NETWORK_KEY} from './rangoConfig';
import {isPolygonLikeToken} from '../Wallet/networkResolver';

export async function buildRangoTokenList({
  networkName,
  tokenLists = [],
  walletRows = [],
  walletAddress = '',
}) {
  if (networkName === 'ETH') {
    const chainId = WalletConstants.ETHNetwork;
    const apiTokens = (tokenLists || []).filter(
      t =>
        !t?.chainId ||
        parseInt(t.chainId, 10) === chainId ||
        String(t.tokenType || '').toUpperCase() === 'ERC20',
    );
    const seen = new Set();
    const merged = [];
    const push = row => {
      const addr = String(row?.address || '').toLowerCase();
      const sym = String(row?.symbol || '').toUpperCase();
      const key = addr || sym;
      if (!key || seen.has(key)) {
        return;
      }
      seen.add(key);
      merged.push({
        ...row,
        chainId,
        decimals: parseInt(row.decimals ?? 18, 10) || 18,
        logoURI: row.logoURI || WalletConstants.defaultLogo,
      });
    };
    apiTokens.forEach(push);
    (walletRows || [])
      .filter(r => r?.enabledStatus !== false && r?.currencySymbol === 'ETH')
      .forEach(r => {
        push({
          name: r.currencyName || 'Ethereum',
          symbol: 'ETH',
          address: WalletConstants.WETHADDRESS,
          decimals: 18,
        });
      });
    return merged;
  }

  if (networkName === BNB_SWAP_NETWORK_KEYS.MAINNET) {
    const customNetworks = await getCustomNetworks();
    return buildBnbSwapTokenList({
      tokenLists,
      walletRows,
      activeChainId: WalletConstants.BnbNetwork,
      nativeWbnb: WalletConstants.BNB_WBNB,
      customNetworks,
    });
  }

  if (networkName === POLYGON_SWAP_NETWORK_KEY) {
    const chainId = WalletConstants.MATICNetwork;
    const customNetworks = await getCustomNetworks();
    const apiTokens = (tokenLists || []).filter(t => {
      const cid = parseInt(t?.chainId, 10);
      return !t?.chainId || cid === chainId;
    });
    const seen = new Set();
    const merged = [];
    const push = row => {
      const addr = String(row?.address || '').toLowerCase();
      const sym = String(row?.symbol || '').toUpperCase();
      const key = addr || sym;
      if (!key || seen.has(key)) {
        return;
      }
      seen.add(key);
      merged.push({
        ...row,
        chainId,
        decimals: parseInt(row.decimals ?? 18, 10) || 18,
        logoURI: row.logoURI || WalletConstants.defaultLogo,
      });
    };
    apiTokens.forEach(push);
    (walletRows || [])
      .filter(
        r =>
          r?.enabledStatus !== false &&
          (r?.currencySymbol === 'MATIC' || isPolygonLikeToken(r, customNetworks)),
      )
      .forEach(r => {
        push({
          name: r.currencyName || 'Polygon',
          symbol: 'MATIC',
          address: WalletConstants.MATIC_WMATIC,
          decimals: 18,
        });
      });
    return merged;
  }

  return [];
}
