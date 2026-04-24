import React from 'react';
import {Image, ImageBackground} from 'react-native';
import {Images} from './Images';
import isEmpty from '../../Global/Helper/isEmpty';
import {WalletConstants} from '../../config/Wallet/WalletConstants';

export const CurrencyImages = (url, tokenType, currencySymbol) => {
  // console.log(currencySymbol, 'currencySymbol');
  let defaultImg =
    (tokenType == 'ERC20' && Images.ERC20) ||
    (tokenType == 'BEP20' && Images.BEP20) ||
    Images.TRC20;
  return (
    <>
      {!isEmpty(url) ? (
        <Image
          style={{
            width: 28,
            height: 28,
            borderRadius: 20,
          }}
          source={{
            uri: url,
          }}
        />
      ) : (
        <ImageBackground
          style={{
            width: 30,
            height: 30,
            borderRadius: 20,
          }}
          imageStyle={{borderRadius: 20}}
          source={defaultImg}
        />
      )}
    </>
  );
};
