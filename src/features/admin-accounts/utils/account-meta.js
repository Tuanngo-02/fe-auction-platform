import { ADMIN_ROLE_LABELS } from '@/config/admin-nav';

export const ROLE_LABELS = {
  ...ADMIN_ROLE_LABELS,
  ROLE_SELLER: 'Người bán',
  ROLE_BIDDER: 'Người mua',
};

/** Thứ tự hiển thị khi backend chưa trả danh sách role được phép cấp. */
export const DEFAULT_ASSIGNABLE_ROLES = [
  'ROLE_SYSTEM_ADMIN',
  'ROLE_AUCTION_ADMIN',
  'ROLE_FINANCE_ADMIN',
  'ROLE_SUPPORT_ADMIN',
  'ROLE_SELLER',
  'ROLE_BIDDER',
];

export const roleLabel = (role) => ROLE_LABELS[role] || role?.replace(/^ROLE_/, '') || '—';

export const STATUS_TABS = [
  { value: '', label: 'Tất cả' },
  { value: 'PENDING', label: 'Chờ kích hoạt' },
  { value: 'ACTIVE', label: 'Đang hoạt động' },
  { value: 'LOCKED', label: 'Đã khóa' },
];

export const STATUS_META = {
  PENDING: { label: 'Chờ kích hoạt', className: 'bg-[#FFFBEB] text-[#854D0E]' },
  ACTIVE: { label: 'Đang hoạt động', className: 'bg-[#ECFDF3] text-[#067647]' },
  LOCKED: { label: 'Đã khóa', className: 'bg-[#FEF2F2] text-[#B91C1C]' },
};

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^0\d{9,10}$/;

/** Kiểm tra form tạo tài khoản, khớp với kiểm tra ở backend. Trả về object lỗi theo field. */
export const validateAccountForm = ({ fullName = '', email = '', phone = '', role = '' }) => {
  const errors = {};
  const name = fullName.trim();
  if (name.length < 2 || name.length > 100) errors.fullName = 'Họ tên phải từ 2 đến 100 ký tự';
  if (!EMAIL_RE.test(email.trim())) errors.email = 'Email không hợp lệ';
  if (phone.trim() && !PHONE_RE.test(phone.trim()))
    errors.phone = 'Số điện thoại gồm 10–11 số, bắt đầu bằng 0';
  if (!role) errors.role = 'Vui lòng chọn vai trò';
  return errors;
};
