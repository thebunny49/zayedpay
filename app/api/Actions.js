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
    console.log(e?.response?.data || e?.message || e, 'err on DappListApi');
    return {
      status: false,
      data: [],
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
    console.log(e?.response?.data || e?.message || e, 'err on DappcategoryApi');
    return {
      status: false,
      data: [],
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

// =============================================================================
// TEMP — remove before production / when backend gives mobile fund-list endpoint
// File: app/api/Actions.js → getAdminFundListApi
// Delete TEMP_ADMIN_FUND_LIST_BEARER and the headers block below.
// =============================================================================
const TEMP_ADMIN_FUND_LIST_BEARER =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OWQ3N2IwNjVlOGQ5ZGE1ZGNmMGViNWIiLCJpYXQiOjE3NzkzNDEzOTd9.UdxssmKXRuy3TAWLXfviJ8BwNvEoT_DIYVfoq3vJFMo';

export const getAdminFundListApi = async () => {
  const url = `${WalletConstants.apiURl}/adminapi/fund-list`;
  console.log('[AdminFundList] fetching:', url);
  const headers = {};
  if (TEMP_ADMIN_FUND_LIST_BEARER) {
    headers.Authorization = `Bearer ${TEMP_ADMIN_FUND_LIST_BEARER}`;
    console.log('[AdminFundList] using TEMP admin Bearer token');
  }
  try {
    const res = await axios({
      method: 'get',
      url,
      headers,
    });
    const payload = res?.data;
    console.log('[AdminFundList] API response:', JSON.stringify(payload));
    const rows = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload?.result)
        ? payload.result
        : Array.isArray(payload)
          ? payload
          : [];
    console.log(
      '[AdminFundList] data received:',
      rows.length,
      'row(s) from admin panel',
    );
    return {
      status: true,
      data: rows,
    };
  } catch (e) {
    const statusCode = e?.response?.status;
    const errBody = e?.response?.data;
    console.log(
      '[AdminFundList] API failed — admin data NOT received',
      'status:',
      statusCode,
      'body:',
      JSON.stringify(errBody),
      statusCode === 401
        ? '→ Token expired or invalid. Copy fresh Bearer from admin panel → TEMP_ADMIN_FUND_LIST_BEARER in app/api/Actions.js'
        : '',
    );
    return {
      status: false,
      data: [],
      apiMsg: e?.response?.data?.message,
      statusCode,
    };
  }
};

export const getActiveStakingPlansApi = async () => {
  return getActiveStakingPlansApiWithOptions();
};

const STAKING_ACTIVE_CACHE_MS = 60000;
let activeStakingPlansCache = {rows: [], fetchedAt: 0};
let activeStakingPlansInFlight = null;
let activeStakingTokensCache = {rows: [], fetchedAt: 0};
let activeStakingTokensInFlight = null;

function isActiveStakingCacheFresh(cache) {
  return (
    Array.isArray(cache?.rows) &&
    cache.fetchedAt > 0 &&
    Date.now() - cache.fetchedAt < STAKING_ACTIVE_CACHE_MS
  );
}

export const getActiveStakingPlansApiWithOptions = async ({
  forceRefresh = false,
} = {}) => {
  if (!forceRefresh && isActiveStakingCacheFresh(activeStakingPlansCache)) {
    return {status: true, data: activeStakingPlansCache.rows, fromCache: true};
  }
  if (!forceRefresh && activeStakingPlansInFlight) {
    return activeStakingPlansInFlight;
  }

  const task = (async () => {
    try {
      const res = await axios({
        method: 'get',
        url: `${WalletConstants.apiURl}/app_v1/staking/active-plans`,
      });
      const rows = Array.isArray(res?.data?.result)
        ? res.data.result
        : Array.isArray(res?.data?.data)
          ? res.data.data
          : [];
      activeStakingPlansCache = {rows, fetchedAt: Date.now()};
      return {
        status: true,
        data: rows,
      };
    } catch (e) {
      console.log(e?.response?.data, 'err on getActiveStakingPlansApi');
      return {
        status: false,
        data: activeStakingPlansCache.rows || [],
        apiMsg: e?.response?.data?.message,
      };
    }
  })().finally(() => {
    activeStakingPlansInFlight = null;
  });

  activeStakingPlansInFlight = task;
  return task;
};

export const getActiveStakingTokensApi = async ({forceRefresh = false} = {}) => {
  if (!forceRefresh && isActiveStakingCacheFresh(activeStakingTokensCache)) {
    return {status: true, data: activeStakingTokensCache.rows, fromCache: true};
  }
  if (!forceRefresh && activeStakingTokensInFlight) {
    return activeStakingTokensInFlight;
  }

  const task = (async () => {
    try {
      const res = await axios({
        method: 'get',
        url: `${WalletConstants.apiURl}/app_v1/staking/active-tokens`,
      });
      const rows = Array.isArray(res?.data?.result) ? res.data.result : [];
      activeStakingTokensCache = {rows, fetchedAt: Date.now()};
      return {status: true, data: rows};
    } catch (e) {
      console.log(e?.response?.data, 'err on getActiveStakingTokensApi');
      return {status: false, data: activeStakingTokensCache.rows || []};
    }
  })().finally(() => {
    activeStakingTokensInFlight = null;
  });

  activeStakingTokensInFlight = task;
  return task;
};

export const getStakingAdminWalletApi = async (network) => {
  try {
    const res = await axios({
      method: 'get',
      url: `${WalletConstants.apiURl}/app_v1/staking/admin-wallet`,
      params: network ? {network} : undefined,
    });
    console.log('[Staking] admin-wallet raw response:', res?.data);
    return {
      status: true,
      data: res?.data?.result || null,
    };
  } catch (e) {
    console.log(e?.response?.data, 'err on getStakingAdminWalletApi');
    return {
      status: false,
      data: null,
      apiMsg: e?.response?.data?.error || e?.response?.data?.message,
    };
  }
};

export const submitStakeApi = async params => {
  try {
    const res = await axios({
      method: 'post',
      url: `${WalletConstants.apiURl}/app_v1/staking/submit-stake`,
      data: params,
    });
    const ok = res?.data?.status === 'success';
    return {
      status: ok,
      data: res?.data?.result,
      msg: res?.data?.messages || res?.data?.message,
      apiMsg: ok ? undefined : res?.data?.error || res?.data?.message,
    };
  } catch (e) {
    const errorData = e?.response?.data;
    console.log(errorData, 'err on submitStakeApi');
    const fallbackMsg =
      errorData?.error ||
      errorData?.message ||
      errorData?.detail ||
      errorData?.title ||
      e?.message ||
      'Submit stake request failed.';
    const retryAfterSec = Number(errorData?.retry_after);
    return {
      status: false,
      apiMsg: String(fallbackMsg),
      statusCode: Number(e?.response?.status || errorData?.status || 0),
      retryAfterSec: Number.isFinite(retryAfterSec) ? retryAfterSec : 0,
    };
  }
};

export const getMyStakesApi = async walletAddress => {
  try {
    const res = await axios({
      method: 'get',
      url: `${WalletConstants.apiURl}/app_v1/staking/my-stakes`,
      params: {wallet_address: walletAddress},
    });
    const rows = Array.isArray(res?.data?.result) ? res.data.result : [];
    return {
      status: true,
      data: rows,
    };
  } catch (e) {
    console.log(e?.response?.data, 'err on getMyStakesApi');
    return {
      status: false,
      data: [],
      apiMsg: e?.response?.data?.error || e?.response?.data?.message,
    };
  }
};

export const claimStakeApi = async params => {
  try {
    const res = await axios({
      method: 'post',
      url: `${WalletConstants.apiURl}/app_v1/staking/claim-stake`,
      data: params,
    });
    return {
      status: res?.data?.status === 'success',
      data: res?.data?.result,
      msg: res?.data?.messages || res?.data?.message,
      apiMsg: res?.data?.error,
    };
  } catch (e) {
    console.log(e?.response?.data, 'err on claimStakeApi');
    return {
      status: false,
      apiMsg: e?.response?.data?.error || e?.response?.data?.message,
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
