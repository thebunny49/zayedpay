import axios from 'axios';

export const getCurrencyDetails = async (curName, fiatSym) => {
  let curNameVal = curName == 'bnb smart chain' ? 'binancecoin' : curName;

  try {
    const imgapiUrl = `https://api.coingecko.com/api/v3/coins/${curNameVal}`;
    const fiatapiUrl = `https://api.coingecko.com/api/v3/simple/price?ids=${curNameVal}&vs_currencies=${fiatSym}`;
    const imgRes = await axios.get(imgapiUrl);
    const fiatRes = await axios.get(fiatapiUrl);
    const cryptoData = fiatRes?.data[curNameVal?.toLowerCase()];
    return {
      imgUrl: imgRes?.data?.image?.large,
      fiatValue: cryptoData[fiatSym?.toLowerCase()],
      status: true,
    };
  } catch (e) {
    console.log('e getCurrencyDetails', e);
    return {
      imgUrl: '',
      fiatValue: 0,
      status: false,
    };
  }
};
