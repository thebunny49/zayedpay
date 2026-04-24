import axios from 'axios';
import {coinmarketkey} from '@env';

// export async function updateCurrencyData(currencyList, fiatSymbol) {
//   const fiatCurrency = fiatSymbol;
//   const ids = currencyList.map(currency => currency.capId).filter(Boolean);
//   const priceUrl = `https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest?id=${ids.join(
//     ',',
//   )}&convert=${fiatCurrency}`;
//   const imageUrl = `https://pro-api.coinmarketcap.com/v1/cryptocurrency/info?id=${ids.join(
//     ',',
//   )}`;

//   try {
//     const priceResponse = await fetch(priceUrl, {
//       headers: {
//         'X-CMC_PRO_API_KEY': coinmarketkey,
//       },
//     });

//     if (!priceResponse.ok) {
//       throw new Error(
//         `Price API request failed with status ${priceResponse.status}`,
//       );
//     }

//     const priceData = await priceResponse.json();
//     const imageResponse = await fetch(imageUrl, {
//       headers: {
//         'X-CMC_PRO_API_KEY': coinmarketkey,
//       },
//     });

//     if (!imageResponse.ok) {
//       throw new Error(
//         `Image API request failed with status ${imageResponse.status}`,
//       );
//     }

//     const imageData = await imageResponse.json();

//     for (const currency of currencyList) {
//       const currencyPriceData = priceData.data[currency.capId];
//       if (currencyPriceData) {
//         currency.fiatVal = currencyPriceData.quote[fiatCurrency].price;
//       } else {
//         console.warn(`Price data not found for currency ID ${currency.capId}`);
//       }

//       const currencyImageData = imageData.data[currency.capId];
//       if (currencyImageData) {
//         currency.imgUrl = currencyImageData.logo;
//       } else {
//         console.warn(`Image data not found for currency ID ${currency.capId}`);
//       }
//     }
//     return {currencyListRes: currencyList};
//   } catch (error) {
//     console.error('Error fetching data:', error);
//   }
// }

export const getMarkCapId = async contractAddress => {
  try {
    const response = await axios.get(
      `https://pro-api.coinmarketcap.com/v1/cryptocurrency/map`,
      {
        params: {
          CMC_PRO_API_KEY: coinmarketkey,
        },
      },
    );

    const data = response.data.data;

    if (Array.isArray(data)) {
      const tokenInfo = data.find(
        token =>
          token.platform &&
          token.platform.token_address === contractAddress?.toLowerCase(),
      );

      if (tokenInfo) {
        const tokenId = tokenInfo.id;
        console.log(`Token ID: ${tokenId}`);
        return {
          tokenId: tokenId,
        };
      } else {
        console.log('Token not found on CoinMarketCap.');
        return {
          tokenId: '',
        };
      }
    } else {
      console.log('Unexpected API response format.');
      return {
        tokenId: '',
      };
    }
  } catch (error) {
    console.error('Error fetching data:', error.message);
    return {
      tokenId: '',
    };
  }
};
