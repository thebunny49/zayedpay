'use strict';

import axios from 'axios';
import isEmpty from './isEmpty';
import {getWalletTransactions} from '../../BlockChainActions/EVMActions';
import {getBTCHistory} from '../../BlockChainActions/BTCActions';
import {WalletConstants} from '../../config/Wallet/WalletConstants';
import {
  buildWalletCacheKey,
  CACHE_TTL,
  isCacheFresh,
  mapWithConcurrency,
  mapWithConcurrencyProgress,
} from './appCacheHelpers';
import {getWalletTokensFingerprint} from './walletBalanceFetch';
import {setWalletActivityCache} from '../../Redux/Actions/appCacheAction';

export const ACTIVITY_TX_LIMIT = 50;
export const ACTIVITY_FETCH_CONCURRENCY = 6;
export const ACTIVITY_ENRICH_MAX = 12;
export const ACTIVITY_ENRICH_CONCURRENCY = 3;

const APPROVE_METHOD_ID = '0x095ea7b3';
const ERC20_TRANSFER_TOPIC =
  '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';

let activityFetchInFlightKey = '';

export const normalizeContractAddress = addr => {
  const c = String(addr || '').trim().toLowerCase();
  return c && c !== '0x' ? c : '';
};

export const resolveTxContractAddress = tx =>
  normalizeContractAddress(
    tx?.contractAddress ||
      tx?.tokenAddress ||
      tx?.tokenContract ||
      tx?.token_contract_address ||
      tx?.rawContract?.address ||
      tx?.tokenInfo?.address ||
      '',
  );

export const buildWalletTokenMap = walletItems => {
  const map = new Map();
  const upsert = (contractAddress, meta) => {
    const contract = normalizeContractAddress(contractAddress);
    if (!contract) {
      return;
    }
    map.set(contract, {
      symbol: meta?.symbol || '',
      name: meta?.name || '',
      decimal: meta?.decimal,
      evmType: meta?.evmType || '',
    });
  };

  (walletItems || []).forEach(item => {
    upsert(item?.contractAddress, {
      symbol: item?.currencySymbol,
      name: item?.currencyName,
      decimal: item?.decimal,
      evmType: item?.evmType,
    });
  });

  return map;
};

const resolveRowSymbol = (tx, tokenMap, walletItem) => {
  const fromApi =
    tx?.tokenSymbol ||
    tx?.asset ||
    tx?.symbol ||
    tx?.rawContract?.symbol ||
    tx?.tokenInfo?.symbol ||
    '';
  if (String(fromApi).trim()) {
    return String(fromApi).trim();
  }
  const contract = resolveTxContractAddress(tx);
  const meta = contract ? tokenMap?.get(contract) : null;
  if (meta?.symbol) {
    return meta.symbol;
  }
  return walletItem?.currencySymbol || '';
};

const resolveTimeStamp = tx => {
  const raw =
    tx?.timeStamp ??
    tx?.timestamp ??
    tx?.blockTimeStamp ??
    tx?.block_timestamp ??
    tx?.time ??
    tx?.createdAt ??
    0;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : 0;
};

const resolveTxHash = tx => tx?.hash || tx?.txid || tx?.id || '';

const getMethodId = input =>
  String(input || '')
    .toLowerCase()
    .slice(0, 10);

const isApproveTx = tx => getMethodId(tx?.input) === APPROVE_METHOD_ID;

const isZeroValueTx = tx => {
  const value = Number(tx?.value || 0);
  return !Number.isFinite(value) || Math.abs(value) === 0;
};

const hasContractInput = tx => {
  const input = String(tx?.input || '').toLowerCase();
  return !isEmpty(input) && input !== '0x';
};

const isTokenTransferRow = tx => {
  if (resolveTxContractAddress(tx)) {
    return true;
  }
  if (!isEmpty(tx?.tokenSymbol)) {
    return true;
  }
  const tokenDecimal = tx?.tokenDecimal ?? tx?.decimals;
  return tokenDecimal != null && String(tokenDecimal) !== '';
};

const resolveExplorerUrl = item => {
  if (!isEmpty(item?.explorerURL)) {
    return item.explorerURL;
  }
  const tokenType = item?.tokenType;
  const evmType = String(item?.evmType || '').toUpperCase();
  if (tokenType === 'BTC') {
    return WalletConstants.BTC_EXPLORER;
  }
  if (tokenType === 'TRC20') {
    return WalletConstants.TRX_EXPLORER;
  }
  if (evmType === 'BNB' || tokenType === 'BEP20') {
    return WalletConstants.BSC_EXPLORER;
  }
  if (evmType === 'MATIC') {
    return WalletConstants.MATIC_EXPLORER;
  }
  if (evmType === 'AVAX') {
    return WalletConstants.AVAX_EXPLORER;
  }
  return WalletConstants.ETH_EXPLORER;
};

export const normalizeHistoryRows = (rows, walletItem, tokenMap) => {
  const owner = String(walletItem?.walletaddress || '').toLowerCase();
  return (rows || [])
    .map(tx => {
      const hash = resolveTxHash(tx);
      const from = String(tx?.from || tx?.sender || '').toLowerCase();
      const to = String(tx?.to || tx?.recipient || '').toLowerCase();
      let procesType = tx?.procesType || 'Other Transactions';
      if (from && owner && from === owner) {
        procesType = 'Send';
      } else if (to && owner && to === owner) {
        procesType = 'Receive';
      }
      const contract = resolveTxContractAddress(tx);
      const meta = contract ? tokenMap?.get(contract) : null;
      return {
        ...tx,
        hash,
        from,
        to,
        procesType,
        contractAddress: contract || tx?.contractAddress,
        symbol: resolveRowSymbol(tx, tokenMap, walletItem),
        networkName:
          walletItem?.networkName ||
          walletItem?.networkCurrencyName ||
          walletItem?.currencyName ||
          walletItem?.currencySymbol,
        tokenType: walletItem?.tokenType,
        evmType: walletItem?.evmType,
        explorerURL: tx?.explorerURL || resolveExplorerUrl(walletItem),
        timeStamp: resolveTimeStamp(tx),
        value: tx?.value || 0,
        decimal:
          tx?.tokenDecimal ??
          tx?.decimals ??
          meta?.decimal ??
          walletItem?.decimal,
        tokenName:
          tx?.tokenName ||
          meta?.name ||
          tx?.asset ||
          walletItem?.currencyName,
      };
    })
    .filter(tx => !isEmpty(tx?.hash));
};

const deriveActionType = tx => {
  if (isApproveTx(tx)) {
    return 'Approved';
  }
  if (hasContractInput(tx) && isZeroValueTx(tx)) {
    return 'Contract Interaction';
  }
  if (tx?.procesType === 'Receive') {
    return 'Receive';
  }
  if (tx?.procesType === 'Send') {
    return 'Send';
  }
  return 'Contract Interaction';
};

const isUsefulTransferRow = tx => {
  if (tx?.procesType === 'Receive') {
    return true;
  }
  if (isApproveTx(tx)) {
    return true;
  }
  if (tx?.procesType === 'Send') {
    if (isZeroValueTx(tx)) {
      return hasContractInput(tx);
    }
    return true;
  }
  if (isZeroValueTx(tx)) {
    return hasContractInput(tx);
  }
  return true;
};

const scoreActivityRow = tx => {
  let points = 0;
  if (isApproveTx(tx)) {
    points += 100;
  } else if (tx?.procesType === 'Receive' && !isZeroValueTx(tx)) {
    points += 90;
  } else if (tx?.procesType === 'Send' && !isZeroValueTx(tx)) {
    points += 80;
  } else if (!isZeroValueTx(tx)) {
    points += 70;
  } else {
    points += 10;
  }
  if (isTokenTransferRow(tx)) {
    points += 60;
  }
  if (!isEmpty(tx?.tokenSymbol)) {
    points += 25;
  }
  return points;
};

const pickBestRowByHash = (rows, tokenMap) => {
  if (!Array.isArray(rows) || rows.length === 0) {
    return null;
  }
  if (rows.length === 1) {
    return rows[0];
  }

  const sorted = [...rows].sort((a, b) => scoreActivityRow(b) - scoreActivityRow(a));
  const primary = sorted[0];

  const tokenRows = rows
    .filter(isTokenTransferRow)
    .sort(
      (a, b) =>
        Math.abs(Number(b?.value) || 0) - Math.abs(Number(a?.value) || 0),
    );
  const bestTokenRow = tokenRows[0];
  if (!bestTokenRow) {
    return primary;
  }

  const symbol = resolveRowSymbol(bestTokenRow, tokenMap, null) || primary.symbol;
  const useTokenAmount =
    isZeroValueTx(primary) && !isZeroValueTx(bestTokenRow);
  const contract =
    normalizeContractAddress(bestTokenRow?.contractAddress) ||
    normalizeContractAddress(primary?.contractAddress);

  return {
    ...primary,
    symbol,
    tokenName: bestTokenRow?.tokenName || primary?.tokenName,
    contractAddress: contract || primary?.contractAddress,
    value: useTokenAmount ? bestTokenRow.value : primary.value,
    procesType: useTokenAmount ? bestTokenRow.procesType : primary.procesType,
    decimal: bestTokenRow?.decimal ?? primary?.decimal,
    tokenSymbol: bestTokenRow?.tokenSymbol || primary?.tokenSymbol,
  };
};

const applyTokenMapToRows = (rows, tokenMap) => {
  if (!tokenMap?.size) {
    return rows;
  }
  return (rows || []).map(item => {
    const contract = normalizeContractAddress(item?.contractAddress);
    if (!contract) {
      return item;
    }
    const meta = tokenMap.get(contract);
    if (!meta?.symbol) {
      return item;
    }
    const currentSymbol = String(
      item?.symbol || item?.tokenSymbol || item?.asset || '',
    ).toUpperCase();
    const expectedSymbol = String(meta.symbol || '').toUpperCase();
    if (currentSymbol === expectedSymbol) {
      return item;
    }
    return {
      ...item,
      symbol: meta.symbol,
      tokenName: item?.tokenName || meta.name,
      decimal: item?.decimal ?? meta.decimal,
    };
  });
};

export const normalizeActivityFeed = (rows, tokenMap) => {
  const useful = (rows || []).filter(isUsefulTransferRow);
  const grouped = new Map();
  useful.forEach(tx => {
    const key = String(tx?.hash || '').toLowerCase();
    if (isEmpty(key)) {
      return;
    }
    if (!grouped.has(key)) {
      grouped.set(key, []);
    }
    grouped.get(key).push(tx);
  });

  const deduped = [];
  grouped.forEach(groupRows => {
    const picked = pickBestRowByHash(groupRows, tokenMap);
    if (!picked) {
      return;
    }
    deduped.push({
      ...picked,
      rowType: deriveActionType(picked),
    });
  });

  deduped.sort((a, b) => Number(b?.timeStamp || 0) - Number(a?.timeStamp || 0));
  return applyTokenMapToRows(deduped, tokenMap);
};

const parseHexBigInt = value => {
  try {
    const raw = String(value || '0');
    if (raw.startsWith('0x')) {
      return BigInt(raw);
    }
    return BigInt(raw);
  } catch (e) {
    return 0n;
  }
};

const bigIntToDecimal = (value, decimals = 18) => {
  try {
    const d = Number(decimals);
    if (!Number.isFinite(d) || d < 0) {
      return 0;
    }
    const base = 10n ** BigInt(d);
    const whole = value / base;
    const frac = value % base;
    const fracNum = Number(frac) / Number(base);
    const result = Number(whole) + fracNum;
    return Number.isFinite(result) ? result : 0;
  } catch (e) {
    return 0;
  }
};

const decodeLogTransferAmount = transferLog => {
  const raw = parseHexBigInt(transferLog?.data);
  const n = Number(raw);
  if (!Number.isFinite(n)) {
    return 0;
  }
  return Math.abs(n);
};

export async function enrichContractTokenRows(rows, walletItems) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return rows;
  }
  const apiKey =
    WalletConstants.noderealKey ||
    WalletConstants.bscscankey ||
    WalletConstants.etherscankey ||
    '';
  if (isEmpty(apiKey)) {
    return rows;
  }

  const endpoint = `${WalletConstants.BSCTRACE_RPC}/${apiKey}`;
  const tokenMap = buildWalletTokenMap(walletItems);

  const candidates = rows.filter(tx => {
    if (isEmpty(tx?.hash) || !hasContractInput(tx)) {
      return false;
    }
    const contract = resolveTxContractAddress(tx);
    if (contract && tokenMap.has(contract)) {
      return false;
    }
    return (
      isZeroValueTx(tx) ||
      !isTokenTransferRow(tx) ||
      String(tx?.symbol || '').toUpperCase() === 'BNB'
    );
  });
  if (candidates.length === 0) {
    return rows;
  }

  const candidateHashes = [...new Set(candidates.map(item => String(item.hash).toLowerCase()))].slice(
    0,
    ACTIVITY_ENRICH_MAX,
  );
  const enrichedByHash = new Map();

  await mapWithConcurrency(
    candidateHashes,
    ACTIVITY_ENRICH_CONCURRENCY,
    async hash => {
      try {
        const body = {
          jsonrpc: '2.0',
          id: 1,
          method: 'eth_getTransactionReceipt',
          params: [hash],
        };
        const res = await axios.post(endpoint, body);
        const receipt = res?.data?.result;
        const logs = Array.isArray(receipt?.logs) ? receipt.logs : [];
        const groupRows = rows.filter(r => String(r.hash).toLowerCase() === hash);
        const owner = String(
          groupRows.find(r => !isEmpty(r?.from))?.from ||
            groupRows[0]?.from ||
            '',
        ).toLowerCase();
        const walletAddrs = new Set(
          (walletItems || [])
            .map(w => String(w?.walletaddress || '').toLowerCase())
            .filter(Boolean),
        );
        const transferCandidates = logs
          .filter(log => {
            const topic0 = String(log?.topics?.[0] || '').toLowerCase();
            if (topic0 !== ERC20_TRANSFER_TOPIC) {
              return false;
            }
            const fromTopic = `0x${String(log?.topics?.[1] || '').slice(-40)}`.toLowerCase();
            const toTopic = `0x${String(log?.topics?.[2] || '').slice(-40)}`.toLowerCase();
            return (
              fromTopic === owner ||
              toTopic === owner ||
              walletAddrs.has(fromTopic) ||
              walletAddrs.has(toTopic)
            );
          })
          .sort((a, b) => {
            const aContract = String(a?.address || '').toLowerCase();
            const bContract = String(b?.address || '').toLowerCase();
            const aKnown = tokenMap.has(aContract) ? 1 : 0;
            const bKnown = tokenMap.has(bContract) ? 1 : 0;
            if (aKnown !== bKnown) {
              return bKnown - aKnown;
            }
            return decodeLogTransferAmount(b) - decodeLogTransferAmount(a);
          });
        const transferLog = transferCandidates[0];
        if (!transferLog) {
          return;
        }

        const tokenContract = String(transferLog?.address || '').toLowerCase();
        const tokenMeta = tokenMap.get(tokenContract);
        const decimals = Number(tokenMeta?.decimal ?? 18);
        const amount = bigIntToDecimal(parseHexBigInt(transferLog?.data), decimals);
        const fromTopic = `0x${String(transferLog?.topics?.[1] || '').slice(-40)}`.toLowerCase();
        const toTopic = `0x${String(transferLog?.topics?.[2] || '').slice(-40)}`.toLowerCase();
        const rowType =
          fromTopic === owner ? 'Send' : toTopic === owner ? 'Receive' : 'Contract Interaction';

        enrichedByHash.set(hash, {
          symbol:
            tokenMeta?.symbol ||
            rows.find(r => String(r.hash).toLowerCase() === hash)?.symbol,
          tokenName: tokenMeta?.name || '',
          contractAddress: tokenContract,
          value: amount,
          procesType: rowType,
          rowType,
        });
      } catch (e) {}
    },
  );

  return rows.map(item => {
    const key = String(item?.hash || '').toLowerCase();
    if (!enrichedByHash.has(key)) {
      return item;
    }
    return {
      ...item,
      ...enrichedByHash.get(key),
    };
  });
}

export function buildHistoryRequestItems(activeItems) {
  const historyRequestMap = new Map();
  (activeItems || []).forEach(item => {
    const tokenType = String(item?.tokenType || '').toUpperCase();
    const shouldFetchByNetworkOnly =
      tokenType === 'ERC20' || tokenType === 'BEP20' || tokenType === 'TRC20';
    const networkKey = [
      item?.walletaddress,
      item?.tokenType,
      item?.evmType || '',
      item?.chainId || '',
      item?.isTestnet ? '1' : '0',
      item?.networkName || item?.networkCurrencyName || item?.currencyName || '',
    ].join('|');
    const key = shouldFetchByNetworkOnly
      ? networkKey
      : `${networkKey}|${item?.contractAddress || ''}`;
    if (!historyRequestMap.has(key)) {
      historyRequestMap.set(
        key,
        shouldFetchByNetworkOnly ? {...item, contractAddress: ''} : item,
      );
    }
  });
  return [...historyRequestMap.values()];
}

async function fetchItemHistory(item, tokenMap, txLimit) {
  const networkName =
    item?.networkName || item?.networkCurrencyName || item?.currencyName;
  const params = {
    address: item?.walletaddress,
    tokenType: item?.tokenType,
    contractAddress: item?.contractAddress,
    currencyName: networkName,
    networkName,
    networkCurrencyName: networkName,
    evmType: item?.evmType,
    decimal: item?.decimal,
    chainId: item?.chainId,
    isTestnet: item?.isTestnet,
    txLimit,
  };

  if (item?.tokenType === 'BTC') {
    const {status, result} = await getBTCHistory(params);
    return status ? normalizeHistoryRows(result, item, tokenMap) : [];
  }

  const {status, result} = await getWalletTransactions(params);
  return status ? normalizeHistoryRows(result, item, tokenMap) : [];
}

/**
 * Fetches merged wallet activity with progressive updates and optional background enrichment.
 */
export async function runWalletActivityFetch(
  walletItems,
  {
    txLimit = ACTIVITY_TX_LIMIT,
    concurrency = ACTIVITY_FETCH_CONCURRENCY,
    onPartial,
    enrich = true,
  } = {},
) {
  const activeItems = (walletItems || []).filter(
    item => item?.enabledStatus !== false && !isEmpty(item?.walletaddress),
  );
  if (activeItems.length === 0) {
    return [];
  }

  const historyRequestItems = buildHistoryRequestItems(activeItems);
  const tokenMap = buildWalletTokenMap(walletItems);

  const fetchOne = item => fetchItemHistory(item, tokenMap, txLimit);

  let historyChunks;
  if (onPartial) {
    historyChunks = await mapWithConcurrencyProgress(
      historyRequestItems,
      concurrency,
      fetchOne,
      partialChunks => {
        const merged = partialChunks.flat();
        if (merged.length > 0) {
          onPartial(normalizeActivityFeed(merged, tokenMap));
        }
      },
    );
  } else {
    historyChunks = await mapWithConcurrency(
      historyRequestItems,
      concurrency,
      fetchOne,
    );
  }

  const normalized = normalizeActivityFeed(historyChunks.flat(), tokenMap);
  if (!enrich) {
    return normalized;
  }

  return enrichContractTokenRows(normalized, walletItems);
}

export function resolveWalletActivityKey(walletList, walletIndex) {
  return buildWalletCacheKey(
    walletIndex,
    getWalletTokensFingerprint(walletList, walletIndex),
  );
}

/** Warm activity cache from WalletHome (non-blocking). */
export async function prefetchWalletActivityIfNeeded({
  dispatch,
  walletList,
  walletIndex,
  activityCache,
}) {
  const walletKey = resolveWalletActivityKey(walletList, walletIndex);
  if (
    activityCache?.walletKey === walletKey &&
    isCacheFresh(activityCache?.fetchedAt, CACHE_TTL.WALLET_ACTIVITY) &&
    Array.isArray(activityCache?.activity) &&
    activityCache.activity.length > 0
  ) {
    return;
  }
  if (activityFetchInFlightKey === walletKey) {
    return;
  }

  const walletItems = walletList?.[walletIndex] || [];
  if (!walletItems.length) {
    return;
  }

  activityFetchInFlightKey = walletKey;
  try {
    const activity = await runWalletActivityFetch(walletItems, {
      enrich: false,
    });
    dispatch(setWalletActivityCache({walletKey, activity}));
    enrichContractTokenRows(activity, walletItems)
      .then(enriched => {
        dispatch(setWalletActivityCache({walletKey, activity: enriched}));
      })
      .catch(() => {});
  } catch (e) {
    console.log(e, 'prefetchWalletActivityIfNeeded');
  } finally {
    if (activityFetchInFlightKey === walletKey) {
      activityFetchInFlightKey = '';
    }
  }
}

export function isWalletActivityFetchInFlight(walletKey) {
  return activityFetchInFlightKey === walletKey;
}

export function markWalletActivityFetchInFlight(walletKey) {
  activityFetchInFlightKey = walletKey || '';
}

export function clearWalletActivityFetchInFlight(walletKey) {
  if (activityFetchInFlightKey === walletKey) {
    activityFetchInFlightKey = '';
  }
}
