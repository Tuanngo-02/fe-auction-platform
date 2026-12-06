export const COMPLAINT_STATUS = {
  PENDING: { label: 'Chờ tiếp nhận', className: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]' },
  IN_PROGRESS: {
    label: 'Đang xử lý',
    className: 'border-[#FE6807]/30 bg-[#FFF1E8] text-[#AD4300]',
  },
  WAITING_EVIDENCE: {
    label: 'Chờ bổ sung',
    className: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9]',
  },
  RESOLVED: { label: 'Đã giải quyết', className: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]' },
};

export const STATUS_TABS = [
  { value: 'PENDING', label: 'Chờ tiếp nhận' },
  { value: 'IN_PROGRESS', label: 'Đang xử lý' },
  { value: 'WAITING_EVIDENCE', label: 'Chờ bổ sung' },
  { value: 'RESOLVED', label: 'Đã giải quyết' },
  { value: 'ALL', label: 'Tất cả' },
];

export const getStatusMeta = (status) =>
  COMPLAINT_STATUS[status] || {
    label: status || '—',
    className: 'border-[#E5E5E9] bg-[#F4F4F2] text-[#62626C]',
  };

export const QUICK_REPLIES = [
  'Bộ phận hỗ trợ đã tiếp nhận và đang xác minh thông tin với các bên liên quan.',
  'Chúng tôi đã liên hệ người bán và sẽ phản hồi kết quả trong vòng 48 giờ.',
  'Yêu cầu của bạn đã được chuyển sang bộ phận Tài chính để xem xét hoàn tiền.',
];

export const MIN_CONTENT = 10;
export const MAX_CONTENT = 1000;
