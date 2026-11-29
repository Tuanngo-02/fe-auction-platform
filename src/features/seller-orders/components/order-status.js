export const ORDER_STATUS_META = {
  PENDING_PAYMENT: {
    label: 'Chờ thanh toán',
    icon: 'schedule',
    className: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
  },
  PAID: {
    label: 'Đã thanh toán',
    icon: 'check_circle',
    className: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
  },
  PROCESSING: {
    label: 'Đang xử lý',
    icon: 'inventory_2',
    className: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
  },
  SHIPPING: {
    label: 'Đang giao hàng',
    icon: 'local_shipping',
    className: 'border-[#FED7AA] bg-[#FFF1E8] text-[#FE6807]',
  },
  SHIPPED: {
    label: 'Đang giao hàng',
    icon: 'local_shipping',
    className: 'border-[#FED7AA] bg-[#FFF1E8] text-[#FE6807]',
  },
  DELIVERED: {
    label: 'Đã giao hàng',
    icon: 'where_to_vote',
    className: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]',
  },
  COMPLETED: {
    label: 'Hoàn tất',
    icon: 'verified',
    className: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
  },
  CANCELLED: {
    label: 'Đã hủy',
    icon: 'cancel',
    className: 'border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]',
  },
  DISPUTED: {
    label: 'Đang khiếu nại',
    icon: 'report_problem',
    className: 'border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]',
  },
};

export const ORDER_STATUS_TABS = [
  { value: '', label: 'Tất cả' },
  { value: 'PENDING_PAYMENT', label: 'Chờ thanh toán' },
  { value: 'PAID', label: 'Đã thanh toán' },
  { value: 'PROCESSING', label: 'Đang xử lý' },
  { value: 'SHIPPED', label: 'Đang giao hàng' },
  { value: 'DELIVERED', label: 'Đã giao hàng' },
  { value: 'COMPLETED', label: 'Hoàn tất' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

export const PAYMENT_STATUS_META = {
  PENDING: {
    label: 'Chờ thanh toán',
    icon: 'pending',
    className: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
  },
  UNPAID: {
    label: 'Chưa thanh toán',
    icon: 'pending',
    className: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
  },
  PAID: {
    label: 'Đã thanh toán',
    icon: 'check_circle',
    className: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
  },
  COMPLETED: {
    label: 'Đã thanh toán',
    icon: 'check_circle',
    className: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
  },
  SUCCESS: {
    label: 'Thành công',
    icon: 'check_circle',
    className: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
  },
  FAILED: {
    label: 'Thất bại',
    icon: 'error',
    className: 'border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]',
  },
  REFUNDED: {
    label: 'Đã hoàn tiền',
    icon: 'undo',
    className: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9]',
  },
  CANCELLED: {
    label: 'Đã hủy',
    icon: 'block',
    className: 'border-[#D4D4D8] bg-[#F4F4F5] text-[#52525B]',
  },
};

export const PAYMENT_STATUS_OPTIONS = [
  { value: '', label: 'Tất cả thanh toán' },
  { value: 'PENDING', label: 'Chờ thanh toán' },
  { value: 'PAID', label: 'Đã thanh toán' },
  { value: 'FAILED', label: 'Thất bại' },
  { value: 'REFUNDED', label: 'Đã hoàn tiền' },
];

export const DELIVERY_STATUS_META = {
  PENDING: {
    label: 'Chờ lấy hàng',
    icon: 'schedule',
    className: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
  },
  PREPARING: {
    label: 'Đang chuẩn bị',
    icon: 'inventory_2',
    className: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
  },
  IN_TRANSIT: {
    label: 'Đang vận chuyển',
    icon: 'local_shipping',
    className: 'border-[#FED7AA] bg-[#FFF1E8] text-[#FE6807]',
  },
  SHIPPING: {
    label: 'Đang vận chuyển',
    icon: 'local_shipping',
    className: 'border-[#FED7AA] bg-[#FFF1E8] text-[#FE6807]',
  },
  SHIPPED: {
    label: 'Đã bàn giao vận chuyển',
    icon: 'local_shipping',
    className: 'border-[#FED7AA] bg-[#FFF1E8] text-[#FE6807]',
  },
  DELIVERED: {
    label: 'Đã giao hàng',
    icon: 'check_circle',
    className: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
  },
  FAILED: {
    label: 'Giao thất bại',
    icon: 'error',
    className: 'border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]',
  },
  RETURNED: {
    label: 'Đã hoàn trả',
    icon: 'assignment_return',
    className: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9]',
  },
  CANCELLED: {
    label: 'Đã hủy',
    icon: 'block',
    className: 'border-[#D4D4D8] bg-[#F4F4F5] text-[#52525B]',
  },
};

export const PRODUCT_CONDITION_LABELS = {
  NEW: 'Mới 100%',
  LIKE_NEW: 'Như mới',
  USED: 'Đã qua sử dụng',
  COLLECTIBLE: 'Sưu tầm / Cổ vật',
  GOOD: 'Tốt',
  FAIR: 'Khá',
};

export const getOrderStatusMeta = (status) => {
  const key = String(status || '').toUpperCase();
  return (
    ORDER_STATUS_META[key] || {
      label: status || '—',
      icon: 'help_outline',
      className: 'border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]',
    }
  );
};

export const getPaymentStatusMeta = (status) => {
  const key = String(status || '').toUpperCase();
  return (
    PAYMENT_STATUS_META[key] || {
      label: status || '—',
      icon: 'help_outline',
      className: 'border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]',
    }
  );
};

export const getDeliveryStatusMeta = (status) => {
  const key = String(status || '').toUpperCase();
  return (
    DELIVERY_STATUS_META[key] || {
      label: status || '—',
      icon: 'local_shipping',
      className: 'border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]',
    }
  );
};

export const getConditionLabel = (condition) => {
  if (!condition) return '—';
  const key = String(condition).toUpperCase();
  return PRODUCT_CONDITION_LABELS[key] || condition;
};

export const TIMELINE_STATUS_LABELS = {
  ORDER_CREATED: 'Tạo đơn hàng',
  ORDER_PENDING_PAYMENT: 'Chờ thanh toán',
  ORDER_PAID: 'Đã thanh toán',
  ORDER_PROCESSING: 'Đang xử lý đơn hàng',
  ORDER_SHIPPING: 'Đang vận chuyển',
  ORDER_SHIPPED: 'Đang vận chuyển',
  ORDER_DELIVERED: 'Đã giao hàng',
  ORDER_COMPLETED: 'Hoàn tất',
  ORDER_CANCELLED: 'Đã hủy đơn hàng',
  ORDER_DISPUTED: 'Đang khiếu nại',
  PAYMENT_PENDING: 'Chờ thanh toán',
  PAYMENT_UNPAID: 'Chưa thanh toán',
  PAYMENT_PAID: 'Đã thanh toán',
  PAYMENT_COMPLETED: 'Đã thanh toán',
  PAYMENT_SUCCESS: 'Đã thanh toán',
  PAYMENT_FAILED: 'Thanh toán thất bại',
  PAYMENT_REFUNDED: 'Đã hoàn tiền',
  PAYMENT_CANCELLED: 'Đã hủy thanh toán',
  SHIPMENT_PENDING: 'Chờ lấy hàng',
  SHIPMENT_CREATED: 'Tạo vận đơn',
  SHIPMENT_PREPARING: 'Đang chuẩn bị hàng',
  SHIPMENT_IN_TRANSIT: 'Đang vận chuyển',
  SHIPMENT_SHIPPING: 'Đang vận chuyển',
  SHIPMENT_SHIPPED: 'Đã bàn giao vận chuyển',
  SHIPMENT_DELIVERED: 'Đã giao hàng',
  SHIPMENT_FAILED: 'Giao hàng thất bại',
  SHIPMENT_RETURNED: 'Đã hoàn trả',
  SHIPMENT_CANCELLED: 'Đã hủy vận chuyển',
  SHIPPING: 'Đang vận chuyển',
};

export const getTimelineStatusLabel = (status) => {
  if (!status) return '—';
  const key = String(status).trim().toUpperCase();
  if (TIMELINE_STATUS_LABELS[key]) return TIMELINE_STATUS_LABELS[key];
  if (ORDER_STATUS_META[key]) return ORDER_STATUS_META[key].label;
  if (PAYMENT_STATUS_META[key]) return PAYMENT_STATUS_META[key].label;
  if (DELIVERY_STATUS_META[key]) return DELIVERY_STATUS_META[key].label;
  return status;
};
