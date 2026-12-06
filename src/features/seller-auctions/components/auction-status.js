export const AUCTION_STATUS_META = {
  AUTO_AFTER_APPROVAL: {
    label: 'Chờ duyệt sản phẩm',
    icon: 'event_upcoming',
    className: 'border-[#FE6807]/30 bg-[#FFF1E8] text-[#AD4300]',
  },
  AUTO_SCHEDULED: {
    label: 'Chờ duyệt sản phẩm (đã hẹn giờ)',
    icon: 'event_upcoming',
    className: 'border-[#FE6807]/30 bg-[#FFF1E8] text-[#AD4300]',
  },
  DRAFT: {
    label: 'Bản nháp',
    icon: 'edit_note',
    className: 'border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]',
  },
  PENDING_REVIEW: {
    label: 'Chờ duyệt',
    icon: 'hourglass_top',
    className: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
  },
  SCHEDULED: {
    label: 'Sắp diễn ra',
    icon: 'schedule',
    className: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
  },
  ACTIVE: {
    label: 'Đang diễn ra',
    icon: 'sensors',
    className: 'border-[#FED7AA] bg-[#FFF1E8] text-[#FE6807]',
    isLive: true,
  },
  PAUSED: {
    label: 'Tạm dừng',
    icon: 'pause_circle',
    className: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
  },
  FINISHED: {
    label: 'Đã kết thúc',
    icon: 'gavel',
    className: 'border-[#E5E5E9] bg-[#F4F4F2] text-[#09080E]',
  },
  REJECTED: {
    label: 'Bị từ chối',
    icon: 'cancel',
    className: 'border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]',
  },
  CANCELLED: {
    label: 'Đã hủy',
    icon: 'block',
    className: 'border-[#D4D4D8] bg-[#F4F4F5] text-[#52525B]',
  },
};

export const AUCTION_STATUS_TABS = [
  { value: '', label: 'Tất cả' },
  { value: 'DRAFT', label: 'Nháp' },
  { value: 'PENDING_REVIEW', label: 'Chờ duyệt' },
  { value: 'SCHEDULED', label: 'Sắp diễn ra' },
  { value: 'ACTIVE', label: 'Đang diễn ra' },
  { value: 'PAUSED', label: 'Tạm dừng' },
  { value: 'FINISHED', label: 'Đã kết thúc' },
  { value: 'REJECTED', label: 'Bị từ chối' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

export const MODERATION_ACTION_LABELS = {
  APPROVE: 'Phê duyệt phiên đấu giá',
  APPROVED: 'Phê duyệt phiên đấu giá',
  REJECT: 'Từ chối phiên đấu giá',
  REJECTED: 'Từ chối phiên đấu giá',
  PAUSE: 'Tạm dừng phiên đấu giá',
  PAUSED: 'Tạm dừng phiên đấu giá',
  RESUME: 'Tiếp tục phiên đấu giá',
  CANCEL: 'Hủy phiên đấu giá',
  CANCELLED: 'Hủy phiên đấu giá',
};

export const BID_VALIDITY_META = {
  VALID: {
    label: 'Hợp lệ',
    className: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
  },
  OUTBID: {
    label: 'Bị vượt qua',
    className: 'border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]',
  },
  INVALID: {
    label: 'Không hợp lệ',
    className: 'border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]',
  },
  CANCELLED: {
    label: 'Đã hủy',
    className: 'border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]',
  },
};

export const ORDER_STATUS_LABELS = {
  PENDING_PAYMENT: 'Chờ thanh toán',
  PAID: 'Đã thanh toán',
  PROCESSING: 'Đang xử lý',
  SHIPPED: 'Đang giao hàng',
  DELIVERED: 'Đã giao hàng',
  COMPLETED: 'Hoàn tất',
  CANCELLED: 'Đã hủy',
  DISPUTED: 'Đang khiếu nại',
};

export const getAuctionStatusMeta = (status) => {
  const key = String(status || '').toUpperCase();
  return (
    AUCTION_STATUS_META[key] || {
      label: status || '—',
      icon: 'help_outline',
      className: 'border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]',
    }
  );
};

export const getModerationActionLabel = (actionType) => {
  if (!actionType) return '—';
  const key = String(actionType).toUpperCase();
  return MODERATION_ACTION_LABELS[key] || actionType;
};

export const getBidValidityMeta = (validityStatus) => {
  const key = String(validityStatus || '').toUpperCase();
  return (
    BID_VALIDITY_META[key] || {
      label: validityStatus || '—',
      className: 'border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]',
    }
  );
};

export const getOrderStatusLabel = (orderStatus) => {
  if (!orderStatus) return '—';
  const key = String(orderStatus).toUpperCase();
  return ORDER_STATUS_LABELS[key] || orderStatus;
};

const pad2 = (value) => String(value).padStart(2, '0');

// Chuyển chuỗi ISO UTC sang định dạng YYYY-MM-DDTHH:mm cho input datetime-local
export const toDateTimeLocalValue = (isoString) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

// Chuyển giá trị từ input datetime-local sang chuỗi ISO UTC gửi lên backend
export const toIsoUtcString = (localDateTimeValue) => {
  if (!localDateTimeValue) return '';
  const date = new Date(localDateTimeValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString();
};

export const formatDurationLabel = (startValue, endValue) => {
  if (!startValue || !endValue) return '';
  const start = new Date(startValue);
  const end = new Date(endValue);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return '';
  const diffMs = end.getTime() - start.getTime();
  if (diffMs <= 0) return '';

  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  const parts = [];
  if (days > 0) parts.push(`${days} ngày`);
  if (hours > 0) parts.push(`${hours} giờ`);
  if (minutes > 0 && days === 0) parts.push(`${minutes} phút`);
  return parts.length > 0 ? parts.join(' ') : 'Dưới 1 phút';
};

export const formatCountdownParts = (remainingMs) => {
  const safeMs = Math.max(0, Number(remainingMs) || 0);
  const totalSeconds = Math.floor(safeMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: pad2(days),
    hours: pad2(hours),
    minutes: pad2(minutes),
    seconds: pad2(seconds),
  };
};
