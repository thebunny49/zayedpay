export function isPositionMatured(record, nowMs = Date.now()) {
  const maturity = record?.maturityDate || record?.endDate;
  if (!maturity) {
    return false;
  }
  const end = new Date(maturity).getTime();
  return Number.isFinite(end) && nowMs >= end;
}

export function isPositionClaimed(record) {
  const status = String(record?.status || '').toLowerCase();
  return status === 'completed' || status === 'claimed';
}

export function canClaimPosition(record, nowMs = Date.now()) {
  if (!record || isPositionClaimed(record)) {
    return false;
  }
  const status = String(record?.status || 'Active').toLowerCase();
  if (status === 'cancelled') {
    return false;
  }
  return isPositionMatured(record, nowMs);
}

export function formatTimeRemaining(record, nowMs = Date.now()) {
  const maturity = record?.maturityDate || record?.endDate;
  if (!maturity) {
    return '';
  }
  const end = new Date(maturity).getTime();
  if (!Number.isFinite(end) || nowMs >= end) {
    return '';
  }
  const left = end - nowMs;
  const days = Math.floor(left / (1000 * 60 * 60 * 24));
  const hours = Math.floor((left % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  return `${days}d ${hours}h`;
}

export function getPositionStatusMeta(record, t, nowMs = Date.now()) {
  if (isPositionClaimed(record)) {
    return {
      label: t('tokenStaking.claimed'),
      pillStyle: 'claimed',
      textColor: '#64748B',
    };
  }

  if (String(record?.status || '').toLowerCase() === 'cancelled') {
    return {
      label: record.status,
      pillStyle: 'claimed',
      textColor: '#64748B',
    };
  }

  if (canClaimPosition(record, nowMs)) {
    return {
      label: t('tokenStaking.readyClaim'),
      pillStyle: 'claim',
      textColor: '#16A34A',
    };
  }

  return {
    label: t('tokenStaking.locked'),
    pillStyle: 'locked',
    textColor: '#92400E',
  };
}
