import { formatDateTime } from '@/utils/format';

const TIME_ZONE = 'Asia/Ho_Chi_Minh';

const dateKeyFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export const NOTIFICATION_TYPES = [
  {
    value: 'OUTBID',
    label: 'Bị vượt giá',
    icon: 'gavel',
    iconClass: 'border-[#FE6807]/30 bg-[#FFF1E8] text-[#AD4300]',
    badgeClass: 'border-[#FE6807]/30 bg-[#FFF1E8] text-[#AD4300]',
    dotClass: 'bg-[#FE6807]',
    cardAccentClass: 'border-[#FE6807]/25',
    toastType: 'warning',
  },
  {
    value: 'AUCTION_STARTING',
    label: 'Phiên sắp bắt đầu',
    icon: 'schedule',
    iconClass: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
    badgeClass: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
    dotClass: 'bg-[#2563EB]',
    cardAccentClass: 'border-[#E5E5E9]',
    toastType: 'info',
  },
  {
    value: 'AUCTION_ENDING',
    label: 'Phiên sắp kết thúc',
    icon: 'timer',
    iconClass: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
    badgeClass: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
    dotClass: 'bg-[#D97706]',
    cardAccentClass: 'border-[#FDE68A]',
    toastType: 'warning',
  },
  {
    value: 'AUCTION_WON',
    label: 'Thắng đấu giá',
    icon: 'emoji_events',
    iconClass: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
    badgeClass: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
    dotClass: 'bg-[#166534]',
    cardAccentClass: 'border-[#BBF7D0]',
    toastType: 'success',
  },
  {
    value: 'PAYMENT',
    label: 'Thanh toán',
    icon: 'credit_card',
    iconClass: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
    badgeClass: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
    dotClass: 'bg-[#166534]',
    cardAccentClass: 'border-[#E5E5E9]',
    toastType: 'info',
  },
  {
    value: 'MODERATION',
    label: 'Kiểm duyệt',
    icon: 'verified',
    iconClass: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9]',
    badgeClass: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9]',
    dotClass: 'bg-[#7C3AED]',
    cardAccentClass: 'border-[#E5E5E9]',
    toastType: 'info',
  },
  {
    value: 'SELLER_VERIFICATION',
    label: 'Xác minh người bán',
    icon: 'verified_user',
    iconClass: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
    badgeClass: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
    dotClass: 'bg-[#2563EB]',
    cardAccentClass: 'border-[#E5E5E9]',
    toastType: 'info',
  },
  {
    value: 'SUPPORT_RESPONSE',
    label: 'Phản hồi hỗ trợ',
    icon: 'support_agent',
    iconClass: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
    badgeClass: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
    dotClass: 'bg-[#B91C1C]',
    cardAccentClass: 'border-[#FECACA]',
    toastType: 'warning',
  },
  {
    value: 'SYSTEM',
    label: 'Hệ thống',
    icon: 'campaign',
    iconClass: 'border-[#E5E5E9] bg-[#F4F4F2] text-[#62626C]',
    badgeClass: 'border-[#E5E5E9] bg-[#F4F4F2] text-[#62626C]',
    dotClass: 'bg-[#62626C]',
    cardAccentClass: 'border-[#E5E5E9]',
    toastType: 'info',
  },
];

const NOTIFICATION_TYPE_MAP = Object.fromEntries(
  NOTIFICATION_TYPES.map((item) => [item.value, item]),
);

const DEFAULT_META = NOTIFICATION_TYPE_MAP.SYSTEM;

export const getNotificationTypeMeta = (type) => NOTIFICATION_TYPE_MAP[type] || DEFAULT_META;

export const formatRelativeTime = (value, now = Date.now()) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  const diffMs = Math.max(0, now - date.getTime());
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMinutes < 1) return 'Vừa xong';
  if (diffMinutes < 60) return `${diffMinutes} phút trước`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Hôm qua';
  if (diffDays < 7) return `${diffDays} ngày trước`;

  return formatDateTime(value);
};

export const isTodayInVietnam = (value, now = Date.now()) => {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  return dateKeyFormatter.format(date) === dateKeyFormatter.format(new Date(now));
};
