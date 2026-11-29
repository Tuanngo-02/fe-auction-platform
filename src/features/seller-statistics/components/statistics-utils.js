const TIME_ZONE = 'Asia/Ho_Chi_Minh';

const vnDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export const formatDateForInput = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return vnDateFormatter.format(d);
};

export const getDateRangePreset = (days, now = new Date()) => {
  const end = new Date(now);
  const start = new Date(now);
  start.setDate(start.getDate() - Math.max(1, days) + 1);
  return {
    fromDate: formatDateForInput(start),
    toDate: formatDateForInput(end),
  };
};

export const DATE_RANGE_PRESETS = [
  { days: 7, label: '7 ngày' },
  { days: 30, label: '30 ngày' },
  { days: 90, label: '90 ngày' },
];

export const formatShortDate = (dateStr) => {
  if (!dateStr) return '—';
  const parts = String(dateStr).split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}`;
  }
  return String(dateStr);
};

export const formatCompactVnd = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return '0 ₫';
  if (n >= 1_000_000_000) {
    const num = (n / 1_000_000_000).toFixed(1).replace(/\.0$/, '');
    return `${num} tỷ`;
  }
  if (n >= 1_000_000) {
    const num = (n / 1_000_000).toFixed(1).replace(/\.0$/, '');
    return `${num} tr`;
  }
  if (n >= 1_000) {
    const num = Math.round(n / 1_000);
    return `${num} nghìn`;
  }
  return `${Math.round(n)} ₫`;
};

export const formatPercent = (value) => {
  if (value === null || value === undefined || value === '') return '—';
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  const percent = Math.round(n * 1000) / 10;
  const formatted = percent.toFixed(1).replace(/\.0$/, '');
  return `${formatted}%`;
};

export const STATS_AUCTION_STATUS_META = {
  DRAFT: { label: 'Bản nháp', barColor: 'bg-[#9E9EA7]', badgeClass: 'bg-[#F7F7F5] text-[#62626C]' },
  PENDING_REVIEW: {
    label: 'Chờ duyệt',
    barColor: 'bg-[#EAB308]',
    badgeClass: 'bg-[#FFFBEB] text-[#854D0E]',
  },
  SCHEDULED: {
    label: 'Sắp diễn ra',
    barColor: 'bg-[#3B82F6]',
    badgeClass: 'bg-[#EFF6FF] text-[#1D4ED8]',
  },
  ACTIVE: {
    label: 'Đang diễn ra',
    barColor: 'bg-[#FE6807]',
    badgeClass: 'bg-[#FFF1E8] text-[#FE6807]',
  },
  PAUSED: {
    label: 'Tạm dừng',
    barColor: 'bg-[#F59E0B]',
    badgeClass: 'bg-[#FFFBEB] text-[#B45309]',
  },
  FINISHED: {
    label: 'Đã kết thúc',
    barColor: 'bg-[#16A34A]',
    badgeClass: 'bg-[#F0FDF4] text-[#166534]',
  },
  REJECTED: {
    label: 'Bị từ chối',
    barColor: 'bg-[#DC2626]',
    badgeClass: 'bg-[#FEF2F2] text-[#B91C1C]',
  },
  CANCELLED: {
    label: 'Đã hủy',
    barColor: 'bg-[#71717A]',
    badgeClass: 'bg-[#F4F4F5] text-[#52525B]',
  },
};

export const getStatsAuctionStatusMeta = (status) => {
  const key = String(status || '').toUpperCase();
  return (
    STATS_AUCTION_STATUS_META[key] || {
      label: status || 'Khác',
      barColor: 'bg-[#62626C]',
      badgeClass: 'bg-[#F7F7F5] text-[#62626C]',
    }
  );
};
