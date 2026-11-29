import { z } from 'zod';

export const COMPLAINT_TYPES = [
  { value: 'GENERAL', label: 'Chung' },
  { value: 'ORDER_CANCEL', label: 'Hủy đơn' },
  { value: 'ORDER_INCIDENT', label: 'Sự cố đơn hàng' },
  { value: 'SHIPMENT_INCIDENT', label: 'Sự cố giao hàng' },
];

export const COMPLAINT_STATUSES = [
  {
    value: 'PENDING',
    label: 'Chờ tiếp nhận',
    badgeClass: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
    dotClass: 'bg-[#D97706]',
  },
  {
    value: 'IN_PROGRESS',
    label: 'Đang xử lý',
    badgeClass: 'border-[#FE6807]/30 bg-[#FFF1E8] text-[#AD4300]',
    dotClass: 'bg-[#FE6807]',
  },
  {
    value: 'RESOLVED',
    label: 'Đã giải quyết',
    badgeClass: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
    dotClass: 'bg-[#166534]',
  },
];

const COMPLAINT_TYPE_MAP = Object.fromEntries(
  COMPLAINT_TYPES.map((item) => [item.value, item.label]),
);

const COMPLAINT_STATUS_MAP = Object.fromEntries(
  COMPLAINT_STATUSES.map((item) => [item.value, item]),
);

export const getComplaintTypeLabel = (type) => {
  if (!type) return '—';
  const key = String(type).toUpperCase();
  return COMPLAINT_TYPE_MAP[key] || String(type);
};

export const getComplaintStatusMeta = (status) => {
  if (!status) return null;
  const key = String(status).toUpperCase();
  if (COMPLAINT_STATUS_MAP[key]) {
    return COMPLAINT_STATUS_MAP[key];
  }
  return {
    value: String(status),
    label: String(status),
    badgeClass: 'border-[#E5E5E9] bg-[#F4F4F2] text-[#62626C]',
    dotClass: 'bg-[#62626C]',
  };
};

const optionalPositiveIntString = z
  .string()
  .trim()
  .refine((val) => val === '' || (/^\d+$/.test(val) && Number(val) > 0), {
    message: 'Vui lòng nhập mã số nguyên dương hợp lệ',
  });

export const createComplaintSchema = z.object({
  complaintType: z.enum(['GENERAL', 'ORDER_CANCEL', 'ORDER_INCIDENT', 'SHIPMENT_INCIDENT'], {
    error: 'Vui lòng chọn loại khiếu nại',
  }),
  orderId: optionalPositiveIntString,
  auctionId: optionalPositiveIntString,
  complaintContent: z
    .string()
    .trim()
    .min(10, 'Nội dung khiếu nại phải có ít nhất 10 ký tự')
    .max(1000, 'Nội dung khiếu nại không được vượt quá 1000 ký tự'),
});
