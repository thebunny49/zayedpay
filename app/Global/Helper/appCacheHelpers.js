'use strict';

/** Session cache TTLs (ms) — stale-while-revalidate after these ages. */
export const CACHE_TTL = {
  DAPP_LIST: 5 * 60 * 1000,
  DAPP_CATEGORIES: 30 * 60 * 1000,
  WALLET_ACTIVITY: 10 * 60 * 1000,
  MARKET_LIST: 90 * 1000,
  MARKET_DETAIL: 5 * 60 * 1000,
  HOME_DAPPS: 10 * 60 * 1000,
};

export function isCacheFresh(fetchedAt, ttlMs) {
  if (!fetchedAt || !Number.isFinite(fetchedAt)) {
    return false;
  }
  return Date.now() - fetchedAt < ttlMs;
}

export function buildWalletCacheKey(walletIndex, fingerprint = '') {
  return `${walletIndex}:${fingerprint || 'default'}`;
}

/** Run async tasks with limited concurrency (reduces explorer API spikes). */
export async function mapWithConcurrency(items, limit, mapper) {
  const results = new Array(items.length);
  let nextIndex = 0;

  const worker = async () => {
    while (nextIndex < items.length) {
      const i = nextIndex++;
      results[i] = await mapper(items[i], i);
    }
  };

  const workers = Array.from({length: Math.min(limit, items.length)}, () =>
    worker(),
  );
  await Promise.all(workers);
  return results;
}

/** Like mapWithConcurrency but invokes onChunk after each task completes (for progressive UI). */
export async function mapWithConcurrencyProgress(items, limit, mapper, onChunk) {
  const results = new Array(items.length);
  let nextIndex = 0;

  const emit = () => {
    if (!onChunk) {
      return;
    }
    const ready = results.filter(r => r != null).flat();
    onChunk(ready);
  };

  const worker = async () => {
    while (nextIndex < items.length) {
      const i = nextIndex++;
      results[i] = await mapper(items[i], i);
      emit();
    }
  };

  const workers = Array.from({length: Math.min(limit, items.length)}, () =>
    worker(),
  );
  await Promise.all(workers);
  return results;
}
