import {WalletConstants} from '../Wallet/WalletConstants';
import {resolveChainIdForToken} from '../Wallet/networkResolver';
/** Built-in BSC testnet tokens for swap when API has no chainId 97 list. */
const BSC_TESTNET_SWAP_DEFAULTS = [
  {
    name: 'BNB',
    symbol: 'BNB',
    address: WalletConstants.BNB_TESTNET_WBNB,
    decimals: 18,
    chainId: WalletConstants.BnbTestnetNetwork,
    tokenType: 'BEP20',
    logoURI: WalletConstants.defaultLogo,
  },
  {
    name: 'Binance USD',
    symbol: 'BUSD',
    address: '0x7889DdA0619e27137aA3D991e66f65A1621E4c5F',
    decimals: 18,
    chainId: WalletConstants.BnbTestnetNetwork,
    tokenType: 'BEP20',
    logoURI: WalletConstants.defaultLogo,
  },
  {
    name: 'Tether USD',
    symbol: 'USDT',
    address: '0x337610d27c682E97C063c2adFafE5aB6Ee64Fa9e',
    decimals: 18,
    chainId: WalletConstants.BnbTestnetNetwork,
    tokenType: 'BEP20',
    logoURI: WalletConstants.defaultLogo,
  },
];

function normalizeAddress(addr) {
  return String(addr || '')
    .trim()
    .toLowerCase();
}

function normalizeSwapToken(raw, activeChainId, nativeWbnb) {
  if (!raw) {
    return null;
  }
  const symbol = String(raw.symbol || raw.currencySymbol || '').trim();
  const contract = String(raw.address || raw.contractAddress || '').trim();
  const isNative =
    !contract &&
    (symbol === 'BNB' || symbol === 'tBNB' || raw.isNative === true);

  const address = isNative ? nativeWbnb : contract;
  if (!address || !symbol) {
    return null;
  }

  return {
    name: raw.name || raw.currencyName || symbol,
    symbol: symbol === 'tBNB' ? 'BNB' : symbol,
    address,
    decimals: parseInt(raw.decimals ?? raw.decimal ?? 18, 10) || 18,
    chainId: activeChainId,
    tokenType: 'BEP20',
    logoURI: raw.logoURI || raw.imgUrl || WalletConstants.defaultLogo,
  };
}

function walletRowToSwapToken(row, activeChainId, nativeWbnb) {
  if (!row || row.enabledStatus === false) {
    return null;
  }
  const contract = String(row.contractAddress || '').trim();
  const symbol = String(row.currencySymbol || '').trim();
  if (!symbol) {
    return null;
  }
  const dec = row.decimal ?? row.decimals;
  return normalizeSwapToken(
    {
      name: row.currencyName,
      symbol,
      address: contract,
      contractAddress: contract,
      decimals: dec != null ? dec : 18,
      logoURI: row.imgUrl,
    },
    activeChainId,
    nativeWbnb,
  );
}

function tokenMatchesChain(item, activeChainId) {
  const tokenType = String(item?.tokenType || '').toUpperCase();
  if (tokenType && tokenType !== 'BEP20') {
    return false;
  }
  // Skip ambiguous entries: without chainId and without BEP20 type metadata.
  // These often belong to another chain and create false "insufficient liquidity".
  if (item?.chainId == null && tokenType !== 'BEP20') {
    return false;
  }
  const tokenChain = parseInt(item.chainId, 10);
  if (!Number.isFinite(tokenChain)) {
    return false;
  }
  return tokenChain === activeChainId;
}

function mergeByAddress(tokens) {
  const seen = new Set();
  const out = [];
  for (const t of tokens) {
    const key = normalizeAddress(t.address);
    if (!key || seen.has(key)) {
      continue;
    }
    seen.add(key);
    out.push(t);
  }
  return out;
}

/**
 * API catalog + enabled wallet tokens + testnet defaults for the active BNB chain.
 */
export function buildBnbSwapTokenList({
  tokenLists = [],
  walletRows = [],
  activeChainId,
  nativeWbnb,
  customNetworks = [],
}) {
  const wbnb =
    nativeWbnb ||
    (activeChainId === WalletConstants.BnbTestnetNetwork
      ? WalletConstants.BNB_TESTNET_WBNB
      : WalletConstants.BNB_WBNB);

  const merged = [];

  (tokenLists || []).forEach(item => {
    if (!tokenMatchesChain(item, activeChainId)) {
      return;
    }
    const normalized = normalizeSwapToken(item, activeChainId, wbnb);
    if (normalized) {
      merged.push(normalized);
    }
  });

  (walletRows || []).forEach(row => {
    const chainId = resolveChainIdForToken(row, customNetworks);
    if (chainId !== activeChainId) {
      return;
    }
    const normalized = walletRowToSwapToken(row, activeChainId, wbnb);
    if (normalized) {
      merged.push(normalized);
    }
  });

  if (activeChainId === WalletConstants.BnbTestnetNetwork) {
    BSC_TESTNET_SWAP_DEFAULTS.forEach(item => {
      merged.push({...item});
    });
  } else {
    const hasBnb = merged.some(
      t => normalizeAddress(t.address) === normalizeAddress(wbnb),
    );
    if (!hasBnb) {
      merged.unshift({
        name: 'BNB',
        symbol: 'BNB',
        address: wbnb,
        decimals: 18,
        chainId: activeChainId,
        tokenType: 'BEP20',
        logoURI: WalletConstants.defaultLogo,
      });
    }
  }

  return mergeByAddress(merged);
}

/** Match swap picker row to a wallet entry (for balance fallback). */
export function findWalletRowForSwapToken(item, walletSlice, nativeWbnb) {
  if (!item || !walletSlice?.length) {
    return null;
  }
  const sym = String(item.symbol || '').toUpperCase();
  const addr = String(item.address || '').toLowerCase();
  const wbnb = String(nativeWbnb || '').toLowerCase();

  return (
    walletSlice.find(row => {
      if (row?.enabledStatus === false) {
        return false;
      }
      const rowSym = String(row.currencySymbol || '').toUpperCase();
      const rowContract = String(row.contractAddress || '')
        .trim()
        .toLowerCase();

      if (addr && rowContract && rowContract === addr) {
        return true;
      }
      if (rowSym === sym && (!rowContract || !addr || rowContract === addr)) {
        return true;
      }
      if (
        !rowContract &&
        (sym === 'BNB' || sym === 'TBNB') &&
        (rowSym === 'BNB' || rowSym === 'TBNB' || rowSym === sym)
      ) {
        return true;
      }
      if (sym === 'BNB' && addr === wbnb && !rowContract) {
        return rowSym === 'BNB' || rowSym === 'TBNB';
      }
      if (rowSym === sym && !rowContract && !addr) {
        return true;
      }
      return false;
    }) || null
  );
}
