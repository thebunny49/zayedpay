import React, {useState} from 'react';
import {Image, ImageBackground} from 'react-native';
import {Images} from './Images';
import isEmpty from '../../Global/Helper/isEmpty';
import {WalletConstants} from '../../config/Wallet/WalletConstants';

export const CurrencyImages = (url, tokenType, currencySymbol) => {
  const formattedSymbol = (currencySymbol || '').toUpperCase();
  const symbolIconMap = {
    BTC: 'https://s2.coinmarketcap.com/static/img/coins/64x64/1.png',
    ETH: 'https://s2.coinmarketcap.com/static/img/coins/64x64/1027.png',
    BNB: 'https://s2.coinmarketcap.com/static/img/coins/64x64/1839.png',
    TRX: 'https://s2.coinmarketcap.com/static/img/coins/64x64/1958.png',
    USDT: 'https://s2.coinmarketcap.com/static/img/coins/64x64/825.png',
    USDC: 'https://s2.coinmarketcap.com/static/img/coins/64x64/3408.png',
  };
  const normalizedUrl = !isEmpty(url)
    ? `${url}`.startsWith('http')
      ? url
      : `${WalletConstants.apiURl}/${url}`.replace(/([^:]\/)\/+/g, '$1')
    : '';
  const remoteIconUrl = !isEmpty(normalizedUrl)
    ? normalizedUrl
    : symbolIconMap[formattedSymbol] || '';
  const FallbackCurrencyImage = () => {
    const [hasError, setHasError] = useState(false);
    const showFallback = hasError || isEmpty(remoteIconUrl);

    if (showFallback) {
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
        source={{
          uri: remoteIconUrl,
        }}
        onError={() => setHasError(true)}
      />
    );
  };

  return <FallbackCurrencyImage />;
};
