const REFUND_STATUS_MAP = {
  PENDING: {
    label: 'Chờ xử lý',
    badgeClass: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
    dotClass: 'bg-[#D97706]',
  },
  PROCESSING: {
    label: 'Đang xử lý',
    badgeClass: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
    dotClass: 'bg-[#2563EB]',
  },
  APPROVED: {
    label: 'Đã duyệt chi',
    badgeClass: 'border-[#FE6807]/30 bg-[#FFF1E8] text-[#AD4300]',
    dotClass: 'bg-[#FE6807]',
  },
  COMPLETED: {
    label: 'Đã hoàn tiền',
    badgeClass: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
    dotClass: 'bg-[#166534]',
  },
  REFUNDED: {
    label: 'Đã hoàn tiền',
    badgeClass: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
    dotClass: 'bg-[#166534]',
  },
  REJECTED: {
    label: 'Từ chối',
    badgeClass: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
    dotClass: 'bg-[#B91C1C]',
  },
  FAILED: {
    label: 'Thất bại',
    badgeClass: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
    dotClass: 'bg-[#B91C1C]',
  },
};

export const getRefundStatusMeta = (status) => {
  if (!status) {
    return null;
  }
  const key = String(status).toUpperCase();
  if (REFUND_STATUS_MAP[key]) {
    return REFUND_STATUS_MAP[key];
  }
  return {
    label: String(status),
    badgeClass: 'border-[#E5E5E9] bg-[#F4F4F2] text-[#62626C]',
    dotClass: 'bg-[#62626C]',
  };
};
