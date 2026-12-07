const tone = {
  gray: 'border-[#E5E5E9] bg-[#F4F4F2] text-[#62626C]',
  amber: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
  orange: 'border-[#FE6807]/30 bg-[#FFF1E8] text-[#AD4300]',
  green: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
  red: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
  blue: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
  purple: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9]',
};

export const PRODUCT_STATUS = {
  PENDING: { label: 'Chờ duyệt', className: tone.amber },
  WAITING_SUPPLEMENT: { label: 'Chờ bổ sung', className: tone.purple },
  APPROVED: { label: 'Đã duyệt', className: tone.green },
  REJECTED: { label: 'Từ chối', className: tone.red },
  AI_CHECKING: { label: 'Đang kiểm tra AI', className: tone.blue },
};

export const AUCTION_STATUS = {
  DRAFT: { label: 'Nháp', className: tone.gray },
  PENDING_REVIEW: { label: 'Chờ duyệt', className: tone.amber },
  AUTO_AFTER_APPROVAL: { label: 'Chờ duyệt sản phẩm', className: tone.orange },
  AUTO_SCHEDULED: { label: 'Chờ duyệt sản phẩm (hẹn giờ)', className: tone.orange },
  SCHEDULED: { label: 'Sắp diễn ra', className: tone.blue },
  ACTIVE: { label: 'Đang diễn ra', className: tone.orange },
  PAUSED: { label: 'Tạm dừng', className: tone.purple },
  FINISHED: { label: 'Đã kết thúc', className: tone.green },
  CANCELLED: { label: 'Đã hủy', className: tone.red },
  REJECTED: { label: 'Bị từ chối', className: tone.red },
};

export const AI_STATUS = {
  PASSED: { label: 'Ảnh đạt chuẩn', className: tone.green },
  NEEDS_REVIEW: { label: 'Cần xem xét (>60% AI)', className: tone.amber },
  FAILED: { label: 'Nghi ảnh AI', className: tone.red },
  PENDING: { label: 'Chưa kiểm tra', className: tone.gray },
};

export const ACTION_LABELS = {
  APPROVE: 'Duyệt',
  REJECT: 'Từ chối',
  PAUSE: 'Tạm dừng',
  RESUME: 'Tiếp tục',
  CANCEL: 'Hủy phiên',
  REQUEST_SUPPLEMENT: 'Yêu cầu bổ sung',
};

export const getMeta = (map, value) => map[value] || { label: value || '—', className: tone.gray };

export const PRODUCT_TABS = [
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'WAITING_SUPPLEMENT', label: 'Chờ bổ sung' },
  { value: 'APPROVED', label: 'Đã duyệt' },
  { value: 'REJECTED', label: 'Từ chối' },
  { value: 'ALL', label: 'Tất cả' },
];

export const AUCTION_TABS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING_REVIEW', label: 'Chờ duyệt' },
  { value: 'SCHEDULED', label: 'Sắp diễn ra' },
  { value: 'ACTIVE', label: 'Đang diễn ra' },
  { value: 'PAUSED', label: 'Tạm dừng' },
  { value: 'FINISHED', label: 'Đã kết thúc' },
  { value: 'CANCELLED', label: 'Đã hủy' },
  { value: 'REJECTED', label: 'Bị từ chối' },
];

/** yyyy-MM-dd theo giờ Việt Nam. */
export const toIsoDate = (date) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(date);

export const defaultRange = (days = 30) => {
  const to = new Date();
  const from = new Date(to.getTime() - (days - 1) * 24 * 60 * 60 * 1000);
  return { fromDate: toIsoDate(from), toDate: toIsoDate(to) };
};

export const canPause = (status) => status === 'ACTIVE';
export const canResume = (status) => status === 'PAUSED';
export const canCancel = (status) =>
  ['SCHEDULED', 'ACTIVE', 'PAUSED', 'PENDING_REVIEW'].includes(status);
export const canReview = (status) => status === 'PENDING_REVIEW';
