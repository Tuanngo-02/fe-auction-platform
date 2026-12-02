export const BIDDER_ORDER_STATUS_META = {
  UNPAID: {
    code: 'UNPAID',
    label: 'Đơn hàng chưa thanh toán',
    shortLabel: 'Chưa thanh toán',
    icon: 'error',
    badgeClass: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
    bannerClass: 'border-[#FECACA] bg-[#FEF2F2]',
    iconClass: 'text-[#B91C1C]',
  },
  PAID: {
    code: 'PAID',
    label: 'Đơn hàng đã hoàn tất thanh toán',
    shortLabel: 'Đã thanh toán',
    icon: 'check_circle',
    badgeClass: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
    bannerClass: 'border-[#BFDBFE] bg-[#EFF6FF]',
    iconClass: 'text-[#1D4ED8]',
  },
  'AWAITTING DELIVERY': {
    code: 'AWAITTING DELIVERY',
    label: 'Đơn hàng đang chờ đơn vị giao hàng',
    shortLabel: 'Chờ giao hàng',
    icon: 'inventory_2',
    badgeClass: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
    bannerClass: 'border-[#FDE68A] bg-[#FFFBEB]',
    iconClass: 'text-[#854D0E]',
  },
  DELIVERY: {
    code: 'DELIVERY',
    label: 'Đơn hàng đang được giao',
    shortLabel: 'Đang giao hàng',
    icon: 'local_shipping',
    badgeClass: 'border-[#FED7AA] bg-[#FFF1E8] text-[#FE6807]',
    bannerClass: 'border-[#FED7AA] bg-[#FFF1E8]',
    iconClass: 'text-[#FE6807]',
  },
  COMPLETED: {
    code: 'COMPLETED',
    label: 'Đơn hàng đã hoàn tất giao hàng',
    shortLabel: 'Hoàn thành',
    icon: 'verified',
    badgeClass: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
    bannerClass: 'border-[#BBF7D0] bg-[#F0FDF4]',
    iconClass: 'text-[#166534]',
  },
  REFUND: {
    code: 'REFUND',
    label: 'Đơn hàng đã hoàn tiền',
    shortLabel: 'Hoàn tiền',
    icon: 'undo',
    badgeClass: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9]',
    bannerClass: 'border-[#DDD6FE] bg-[#F5F3FF]',
    iconClass: 'text-[#6D28D9]',
  },
};

export const normalizeBidderStatus = (status) => {
  const key = String(status || '')
    .trim()
    .toUpperCase();
  if (!key || key === 'PENDING' || key === 'PENDING_PAYMENT') return 'UNPAID';
  if (key === 'SUCCESS') return 'PAID';
  if (key === 'AWAITTING_DELIVERY' || key === 'WAITING_DELIVERY') return 'AWAITTING DELIVERY';
  if (key === 'SHIPPING' || key === 'SHIPPED') return 'DELIVERY';
  if (key === 'DELIVERED') return 'COMPLETED';
  if (key === 'REFUNDED' || key === 'CANCELLED') return 'REFUND';
  return key;
};

export const getBidderStatusMeta = (status) => {
  const normalized = normalizeBidderStatus(status);
  return BIDDER_ORDER_STATUS_META[normalized] || BIDDER_ORDER_STATUS_META.UNPAID;
};
