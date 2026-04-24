import axios from 'axios';
import {WalletConstants} from '../config/Wallet/WalletConstants';

export const QueryFormApi = async params => {
  try {
    const res = await axios({
      method: 'post',
      url: `${WalletConstants.apiURl}/userapi/support-ticket`,
      data: params,
    });
    console.log(res?.data?.message, 'res++++++QueryFormApi');
    return {
      status: true,
      data: res?.data,
      msg: res?.data?.message,
    };
  } catch (e) {
    console.log(e?.response?.data?.message, 'err on QueryFormApi');

    return {
      status: false,
      apiMsg: e?.response?.data?.message,
      apiErr: e?.response?.data?.errors,
    };
  }
};

export const SaveCommissionApi = async params => {
  console.log(
    'SaveCommissionApi params',
    params,
    `${WalletConstants.apiURl}/userapi/save-commission`,
  );
  try {
    const res = await axios({
      method: 'post',
      url: `${WalletConstants.apiURl}/userapi/save-commission`,
      data: params,
    });
    // console.log(res, 'response for SaveCommissionApi....');
    return {
      status: true,
      data: res?.data,
      msg: res?.data?.message,
    };
  } catch (e) {
    console.log(e, 'err on SaveCommissionApi');
    return {
      status: false,
      apiMsg: e?.response?.data?.message,
      apiErr: e?.response?.data?.errors,
    };
  }
};

export const getAdminFeeApi = async chainID => {
  // console.log(chainID, 'chainID');
  try {
    const res = await axios({
      method: 'get',
      url: `${WalletConstants.apiURl}/userapi/get-fee?chainId=${chainID}`,
    });
    // console.log(res?.data?.result, 'res?.data?.result');
    return {
      status: true,
      data: res?.data?.result,
    };
  } catch (e) {
    console.log(e, 'err on getAdminFeeApi');
    return {
      status: false,
      apiMsg: e.response.data.message,
      apiErr: e.response.data.errors,
    };
  }
};

export const BannerImageApi = async () => {
  try {
    const res = await axios({
      method: 'get',
      url: `${WalletConstants.apiURl}/userapi/get-banner`,
    });
    return {
      status: true,
      data: res?.data?.result,
    };
  } catch (e) {
    console.log(e.response.data, 'err on BannerImage');
    return {
      status: false,
    };
  }
};

export const DappListApi = async params => {
  try {
    const res = await axios({
      method: 'post',
      url: `${WalletConstants.apiURl}/app_v1/dapps`,
      data: params,
    });
    // console.log(res?.data, 'res for DappListApi');
    return {
      status: true,
      data: res?.data?.data,
    };
  } catch (e) {
    console.log(e.response.data, 'err on DappListApi');
    return {
      status: false,
    };
  }
};

export const DappcategoryApi = async () => {
  try {
    const res = await axios({
      method: 'post',
      url: `${WalletConstants.apiURl}/app_v1/dappcategory`,
    });
    // console.log(res?.data?.data, 'res for DappcategoryApi');
    return {
      status: true,
      data: res?.data?.data,
    };
  } catch (e) {
    console.log(e.response.data, 'err on DappcategoryApi');
    return {
      status: false,
    };
  }
};

export const ExplorerUrlApi = async () => {
  try {
    const res = await axios({
      method: 'get',
      url: `${WalletConstants.apiURl}/app_v1/frz-explorerlist`,
    });
    // console.log(res?.data?.data, 'res for ExplorerUrlApi');
    return {
      status: true,
      data: res?.data?.data,
      mode: res?.data?.mode,
    };
  } catch (e) {
    console.log(e.response.data, 'err on ExplorerUrlApi');
    return {
      status: false,
    };
  }
};

export const SwapTokenListApi = async () => {
  try {
    const res = await axios({
      method: 'post',
      url: `${WalletConstants.apiURl}/app_v1/tokenlist`,
    });
    // console.log(res?.data, 'res for SwapTokenListApi');
    return {
      status: true,
      data: res?.data?.data,
    };
  } catch (e) {
    console.log(e.response.data, 'err on SwapTokenListApi');
    return {
      status: false,
    };
  }
};

export const updateCurrencyData = async params => {
  // console.log('updateCurrencyData params+++++', params);
  try {
    const res = await axios({
      method: 'post',
      url: `${WalletConstants.apiURl}/app_v1/updatefiatprice`,
      data: params,
    });
    console.log(res?.data?.data, 'res on updateCurrencyData');
    return {
      status: true,
      currencyListRes: Array.isArray(res?.data?.data) ? res?.data?.data : [],
    };
  } catch (e) {
    console.log(e, 'err on updateCurrencyData');
    return {
      status: false,
      currencyListRes: [],
    };
  }
};
