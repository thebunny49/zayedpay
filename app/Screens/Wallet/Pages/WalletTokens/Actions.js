import {WalletConstants} from '../../../../config/Wallet/WalletConstants';
import axios from 'axios';

export const getTokenListApi = async () => {
  const url = `${WalletConstants.apiURl}/app_v1/currencylist`;
  const params = {};
  try {
    let result = await axios({
      method: 'post',
      url: url,
      data: params,
    });

    return {status: true, data: result?.data?.data};
  } catch (e) {
    console.log('e getTokenListApi', e?.response);
    return {
      status: false,
      err: e?.toString(),
    };
  }
};
