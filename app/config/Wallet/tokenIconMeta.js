'use strict';

import {getCapIdForSymbol} from './CoinMarketCapIds';

/** Attach capId when API / wallet row omits it (needed for CMC icons). */
export const enrichTokenIconMeta = token => {
  if (!token) {
    return token;
  }
  const capId = token.capId ?? getCapIdForSymbol(token.currencySymbol);
  if (capId == null) {
    return token;
  }
  return {...token, capId};
};

export const enrichTokenListIconMeta = list =>
  Array.isArray(list) ? list.map(enrichTokenIconMeta) : list;
