import axios from 'axios';
import {getRangoClient} from './rangoClient';
import {
  getRangoApiKey,
  rangoAssetToString,
} from '../config/Swap/rangoConfig';

const RANGO_API_URL = 'https://api.rango.exchange';

function formatRangoError(e) {
  const status = e?.response?.status;
  const body = e?.response?.data;
  const apiMsg =
    body?.error ||
    body?.message ||
    (typeof body === 'string' ? body : null) ||
    e?.message ||
    'Request failed';

  if (status === 403) {
    return (
      'Rango API access denied (403). Request your own free API key at rango.exchange ' +
      '(Discord support) and replace rangoApiKey in .env — the public test key is rate-limited.'
    );
  }
  if (status === 401) {
    return 'Invalid Rango API key. Check rangoApiKey in .env and restart Metro.';
  }
  if (status === 429) {
    return 'Rango rate limit reached. Wait a moment or use your own API key.';
  }
  return apiMsg;
}

async function rangoGetQuoteDirect({
  from,
  to,
  amountAtomic,
  slippage,
  requestId,
}) {
  const apiKey = getRangoApiKey();
  const params = {
    from: rangoAssetToString(from),
    to: rangoAssetToString(to),
    amount: String(amountAtomic),
    slippage,
    ...(requestId ? {requestId} : {}),
  };

  const res = await axios.get(`${RANGO_API_URL}/basic/quote`, {
    params: {...params, apiKey},
    headers: {
      'X-Rango-Id': `zayedpay-mobile-${Date.now()}`,
      'User-Agent': 'ZayedPay-Mobile/1.0',
      Accept: 'application/json',
    },
    timeout: 30000,
  });
  return res.data;
}

export async function rangoVerifyApiKey() {
  const apiKey = getRangoApiKey();
  if (!apiKey) {
    return {status: false, msg: 'Rango API key not configured'};
  }
  try {
    await axios.get(`${RANGO_API_URL}/basic/meta/blockchains`, {
      params: {apiKey},
      headers: {'User-Agent': 'ZayedPay-Mobile/1.0'},
      timeout: 15000,
    });
    return {status: true};
  } catch (e) {
    return {status: false, msg: formatRangoError(e), code: e?.response?.status};
  }
}

export async function rangoGetQuote({
  from,
  to,
  amountAtomic,
  slippage = 1,
  requestId,
}) {
  const apiKey = getRangoApiKey();
  if (!apiKey) {
    return {status: false, msg: 'Rango API key not configured'};
  }
  if (!from || !to) {
    return {status: false, msg: 'Invalid token pair'};
  }

  const client = getRangoClient();
  const payload = {
    from,
    to,
    amount: String(amountAtomic),
    slippage,
    ...(requestId ? {requestId} : {}),
  };

  try {
    const data = client
      ? await client.quote(payload)
      : await rangoGetQuoteDirect({
          from,
          to,
          amountAtomic,
          slippage,
          requestId,
        });
    return {status: true, data};
  } catch (e) {
    const status = e?.response?.status;
    if (status === 403 || status === 401) {
      try {
        const data = await rangoGetQuoteDirect({
          from,
          to,
          amountAtomic,
          slippage,
          requestId,
        });
        return {status: true, data};
      } catch (e2) {
        console.log('rangoGetQuote fallback', e2?.response?.status, e2?.response?.data);
        return {
          status: false,
          msg: formatRangoError(e2),
          code: e2?.response?.status,
          data: e2?.response?.data,
        };
      }
    }
    console.log('rangoGetQuote', status, e?.response?.data || e?.message);
    return {
      status: false,
      msg: formatRangoError(e),
      code: status,
      data: e?.response?.data,
    };
  }
}

export async function rangoWaitForApproval(requestId, approveTxHash, maxAttempts = 30) {
  const client = getRangoClient();
  if (!client || !requestId || !approveTxHash) {
    return {status: false, msg: 'Missing approval context'};
  }

  for (let i = 0; i < maxAttempts; i++) {
    await new Promise(resolve => setTimeout(resolve, 3000));
    try {
      const data = await client.isApproved(requestId, approveTxHash);
      if (data?.isApproved) {
        return {status: true};
      }
      if (data?.txStatus === 'failed' || data?.txStatus === 'FAILED') {
        return {status: false, msg: 'Approve transaction failed'};
      }
    } catch (e) {
      console.log('rangoWaitForApproval', e);
    }
  }

  return {status: false, msg: 'Approve confirmation timed out'};
}

export async function rangoCreateSwap({
  from,
  to,
  amountAtomic,
  slippage,
  fromAddress,
  toAddress,
  requestId,
  disableEstimate = false,
}) {
  const client = getRangoClient();
  if (!client) {
    return {status: false, msg: 'Rango API key not configured'};
  }
  if (!from || !to) {
    return {status: false, msg: 'Invalid token pair'};
  }

  try {
    const data = await client.swap({
      from,
      to,
      amount: String(amountAtomic),
      slippage,
      fromAddress,
      toAddress,
      disableEstimate,
      ...(requestId ? {requestId} : {}),
    });
    return {status: true, data};
  } catch (e) {
    console.log('rangoCreateSwap', e?.response?.status, e?.response?.data);
    return {
      status: false,
      msg: formatRangoError(e),
      code: e?.response?.status,
      data: e?.response?.data,
    };
  }
}
