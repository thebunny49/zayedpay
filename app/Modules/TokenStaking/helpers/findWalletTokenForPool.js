import {normalizeContractAddress} from './resolveStakingNetwork';

const VALID_TOKEN_TYPES = new Set(['BEP20', 'ERC20', 'TRC20']);

function isEvmContract(address) {
  return String(address || '').trim().startsWith('0x');
}

/** Prefer BEP20 on BSC when API does not send tokenType (e.g. SRN). */
export function inferPoolTokenType(pool, walletRow) {
  const walletType = String(walletRow?.tokenType || '').toUpperCase();
  if (VALID_TOKEN_TYPES.has(walletType)) {
    return walletType;
  }
  const poolType = String(pool?.tokenType || '').toUpperCase();
  if (VALID_TOKEN_TYPES.has(poolType)) {
    return poolType;
  }
  if (
    isEvmContract(pool?.contractAddress) ||
    isEvmContract(walletRow?.contractAddress)
  ) {
    return 'BEP20';
  }
  return null;
}

function resolvePoolEvmType(tokenType, pool, walletToken) {
  const networkLabel = String(pool?.networkLabel || '').toLowerCase();
  if (networkLabel.includes('polygon') || String(pool?.evmType || '').toUpperCase() === 'MATIC') {
    return 'MATIC';
  }
  if (tokenType === 'BEP20') {
    return 'BNB';
  }
  if (tokenType === 'ERC20') {
    return 'ETH';
  }
  const walletEvm = String(walletToken?.evmType || '').toUpperCase();
  if (['BNB', 'ETH', 'MATIC', 'AVAX', 'POL'].includes(walletEvm)) {
    return walletToken.evmType;
  }
  return pool?.evmType || walletToken?.evmType;
}

export function buildPoolCurrencyDetails(walletToken, pool) {
  const tokenType = inferPoolTokenType(pool, walletToken);
  return {
    ...walletToken,
    tokenType: tokenType || walletToken.tokenType,
    evmType: resolvePoolEvmType(tokenType, pool, walletToken),
    decimal: walletToken.decimal ?? pool?.decimals ?? 18,
    contractAddress: pool?.contractAddress || walletToken.contractAddress,
    currencyName:
      walletToken.currencyName || pool?.name || walletToken.currencySymbol,
    networkName: pool?.networkLabel || 'BNB',
  };
}

/**
 * Find wallet row for staking — match by contract, then symbol.
 * Does not use admin deposit network (SRN is BSC while admin wallet may be Tron).
 */
export function findWalletTokenForPool(walletList, walletIndex, pool) {
  const wallet = walletList?.[walletIndex];
  if (!Array.isArray(wallet)) {
    return null;
  }

  const contract = normalizeContractAddress(pool?.contractAddress);
  const symbol = String(pool?.symbol || pool?.name || '').toUpperCase();
  const evmTypes = new Set(['BEP20', 'ERC20']);

  const usable = wallet.filter(
    row => row?.privKey && row?.walletaddress && row?.enabledStatus !== false,
  );

  if (contract) {
    const byContract = usable.find(
      row => normalizeContractAddress(row?.contractAddress) === contract,
    );
    if (byContract) {
      return byContract;
    }

    const byContractAny = wallet.find(
      row =>
        row?.privKey &&
        row?.walletaddress &&
        normalizeContractAddress(row?.contractAddress) === contract,
    );
    if (byContractAny) {
      return byContractAny;
    }
  }

  if (symbol) {
    const bySymbol = usable.find(row => {
      const rowSym = String(row?.currencySymbol || '').toUpperCase();
      if (rowSym !== symbol) {
        return false;
      }
      if (contract && isEvmContract(contract)) {
        const rowContract = normalizeContractAddress(row?.contractAddress);
        if (rowContract === contract) {
          return true;
        }
        return (
          evmTypes.has(row?.tokenType) ||
          isEvmContract(row?.contractAddress)
        );
      }
      return true;
    });
    if (bySymbol) {
      return bySymbol;
    }
  }

  return null;
}
