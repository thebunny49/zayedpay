import {RangoClient} from 'rango-sdk-basic';
import {getRangoApiKey} from '../config/Swap/rangoConfig';

/** Official SDK — https://github.com/rango-exchange/rango-sdk */
const RANGO_API_URL = 'https://api.rango.exchange';

let cachedClient = null;
let cachedKey = '';

/**
 * Shared Rango Basic SDK client (same endpoints as manual REST).
 */
export function getRangoClient() {
  const apiKey = getRangoApiKey();
  if (!apiKey) {
    return null;
  }
  if (!cachedClient || cachedKey !== apiKey) {
    cachedClient = new RangoClient(apiKey, false, RANGO_API_URL);
    cachedKey = apiKey;
  }
  return cachedClient;
}

export function resetRangoClient() {
  cachedClient = null;
  cachedKey = '';
}
