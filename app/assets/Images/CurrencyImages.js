import React, {useState} from 'react';
import {Image, ImageBackground} from 'react-native';
import {Images} from './Images';
import isEmpty from '../../Global/Helper/isEmpty';
import {WalletConstants} from '../../config/Wallet/WalletConstants';
import {getCapIdForSymbol} from '../../config/Wallet/CoinMarketCapIds';

/** CoinMarketCap static coin icon (64px). */
export const coinMarketCapIconUrl = capId => {
  const id =
    capId !== null && capId !== undefined && capId !== ''
      ? String(capId).trim()
      : '';
  if (!id || id === '0') {
    return '';
  }
  return `https://s2.coinmarketcap.com/static/img/coins/64x64/${id}.png`;
};

/** Trust Wallet asset repo (matches API paths like blockchains/ethereum/...). */
export const trustWalletIconUrl = imgUrl => {
  const path = (imgUrl || '').trim();
  if (!path.startsWith('blockchains/')) {
    return '';
  }
  return `https://raw.githubusercontent.com/trustwallet/assets/master/${path}`;
};

const SYMBOL_ICON_MAP = {
  BTC: coinMarketCapIconUrl(1),
  ETH: coinMarketCapIconUrl(1027),
  BNB: coinMarketCapIconUrl(1839),
  MATIC: coinMarketCapIconUrl(3890),
  POL: coinMarketCapIconUrl(3890),
  TRX: coinMarketCapIconUrl(1958),
  USDT: coinMarketCapIconUrl(825),
  USDC: coinMarketCapIconUrl(3408),
};

const normalizeBackendImgUrl = url => {
  if (isEmpty(url)) {
    return '';
  }
  const raw = `${url}`.trim();
  if (raw.startsWith('http')) {
    return raw;
  }
  return `${WalletConstants.apiURl}/${raw}`.replace(/([^:]\/)\/+/g, '$1');
};

const resolveCapId = (capId, currencySymbol) => {
  if (capId !== null && capId !== undefined && capId !== '' && capId !== 0) {
    return capId;
  }
  return getCapIdForSymbol(currencySymbol);
};

/** Resolve icon URL: CMC → Trust Wallet path → backend → symbol fallback. */
export const resolveCurrencyIconUrl = (url, currencySymbol, capId) => {
  const resolvedCapId = resolveCapId(capId, currencySymbol);
  const cmcUrl = coinMarketCapIconUrl(resolvedCapId);
  if (!isEmpty(cmcUrl)) {
    return cmcUrl;
  }

  const trustUrl = trustWalletIconUrl(url);
  if (!isEmpty(trustUrl)) {
    return trustUrl;
  }

  const backendUrl = normalizeBackendImgUrl(url);
  if (!isEmpty(backendUrl)) {
    return backendUrl;
  }

  const formattedSymbol = (currencySymbol || '').toUpperCase();
  return SYMBOL_ICON_MAP[formattedSymbol] || '';
};

const collectIconCandidates = (url, currencySymbol, capId) => {
  const seen = new Set();
  const list = [];
  const add = candidate => {
    if (isEmpty(candidate) || seen.has(candidate)) {
      return;
    }
    seen.add(candidate);
    list.push(candidate);
  };

  add(resolveCurrencyIconUrl(url, currencySymbol, capId));

  const resolvedCapId = resolveCapId(capId, currencySymbol);
  add(coinMarketCapIconUrl(resolvedCapId));
  add(trustWalletIconUrl(url));
  add(normalizeBackendImgUrl(url));

  const formattedSymbol = (currencySymbol || '').toUpperCase();
  add(SYMBOL_ICON_MAP[formattedSymbol]);

  return list;
};

export const CurrencyImages = (url, tokenType, currencySymbol, capId) => {
  const candidates = collectIconCandidates(url, currencySymbol, capId);
  const primaryUrl = candidates[0] || '';

  const TokenIcon = () => {
    const [index, setIndex] = useState(0);
    const uri = candidates[index] || '';
    const failed = index >= candidates.length;

    if (failed || isEmpty(uri)) {
      return (
        <ImageBackground
          style={{
            width: 30,
            height: 30,
            borderRadius: 20,
          }}
          imageStyle={{borderRadius: 20}}
          source={Images.Currencys}
        />
      );
    }

    return (
      <Image
        style={{
          width: 28,
          height: 28,
          borderRadius: 20,
        }}
        source={{uri}}
        onError={() => {
          setIndex(prev => prev + 1);
        }}
      />
    );
  };

  return (
    <TokenIcon
      key={`${currencySymbol || ''}_${capId || ''}_${url || ''}_${candidates.join('|')}`}
    />
  );
};
