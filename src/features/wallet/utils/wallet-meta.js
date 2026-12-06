import { useLocation } from 'react-router';

import { paths } from '@/config/paths';

export const TX_TYPES = {
  TOPUP: { label: 'Nạp tiền', icon: 'south_west', tone: 'in' },
  WITHDRAWAL: { label: 'Rút tiền', icon: 'north_east', tone: 'out' },
  DEPOSIT_LOCK: { label: 'Khóa cọc', icon: 'lock', tone: 'out' },
  DEPOSIT_RELEASE: { label: 'Hoàn cọc', icon: 'lock_open', tone: 'in' },
  DEPOSIT_REFUND: { label: 'Hoàn cọc (hủy đăng ký)', icon: 'lock_open', tone: 'in' },
  BID_HOLD: { label: 'Giữ tiền đặt giá', icon: 'gavel', tone: 'out' },
  BID_REFUND: { label: 'Hoàn tiền đặt giá', icon: 'undo', tone: 'in' },
  DEPOSIT_DEDUCT: { label: 'Khấu trừ cọc', icon: 'price_check', tone: 'neutral' },
  ORDER_PAYMENT: { label: 'Thanh toán đơn', icon: 'shopping_bag', tone: 'out' },
  REFUND: { label: 'Hoàn tiền', icon: 'currency_exchange', tone: 'in' },
};

export const TX_TYPE_TABS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'TOPUP', label: 'Nạp tiền' },
  { value: 'WITHDRAWAL', label: 'Rút tiền' },
  { value: 'DEPOSIT', label: 'Cọc' },
  { value: 'BID', label: 'Đặt giá' },
  { value: 'PAYMENT', label: 'Thanh toán' },
  { value: 'REFUND', label: 'Hoàn tiền' },
];

const BADGE = {
  success: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
  pending: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
  danger: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
  neutral: 'border-[#E5E5E9] bg-[#F4F4F2] text-[#62626C]',
  brand: 'border-[#FE6807]/30 bg-[#FFF1E8] text-[#AD4300]',
};

export const TX_STATUSES = {
  SUCCESS: { label: 'Thành công', tone: 'success' },
  PENDING: { label: 'Đang chờ', tone: 'pending' },
  FAILED: { label: 'Thất bại', tone: 'danger' },
  CANCELLED: { label: 'Đã hủy', tone: 'neutral' },
};

export const WITHDRAWAL_STATUSES = {
  PENDING: { label: 'Chờ xử lý', tone: 'pending' },
  APPROVED: { label: 'Đã duyệt', tone: 'success' },
  COMPLETED: { label: 'Đã chuyển', tone: 'success' },
  REJECTED: { label: 'Bị từ chối', tone: 'danger' },
  CANCELLED: { label: 'Đã hủy', tone: 'neutral' },
};

export const DEPOSIT_STATUSES = {
  LOCKED: { label: 'Đang khóa', tone: 'brand' },
  RELEASED: { label: 'Đã hoàn', tone: 'success' },
  REFUNDED: { label: 'Đã hoàn (hủy đăng ký)', tone: 'success' },
  DEDUCTED: { label: 'Đã khấu trừ', tone: 'neutral' },
  REFUNDING: { label: 'Đang xử lý hoàn', tone: 'pending' },
};

export const AUCTION_STATUSES = {
  SCHEDULED: 'Sắp diễn ra',
  ACTIVE: 'Đang diễn ra',
  PAUSED: 'Tạm dừng',
  FINISHED: 'Đã kết thúc',
  CANCELLED: 'Đã hủy',
};

export const badgeClass = (tone) => BADGE[tone] || BADGE.neutral;

export const txTypeMeta = (type) =>
  TX_TYPES[type] || { label: type || '—', icon: 'payments', tone: 'neutral' };

export const BANKS = [
  'Vietcombank',
  'VietinBank',
  'BIDV',
  'Agribank',
  'Techcombank',
  'MB Bank',
  'ACB',
  'VPBank',
  'TPBank',
  'Sacombank',
  'VIB',
  'HDBank',
];

export const QUICK_AMOUNTS = [100000, 500000, 1000000, 5000000, 10000000];

/** Bỏ ký tự không phải số, trả chuỗi số; dùng cho ô nhập tiền. */
export const digitsOnly = (value) =>
  String(value ?? '')
    .replace(/\D/g, '')
    .replace(/^0+(?=\d)/, '');

export const formatDigits = (digits) => (digits ? Number(digits).toLocaleString('vi-VN') : '');

/** Đường dẫn ví theo cổng đang đứng (người dùng /app hoặc người bán /seller). */
export const useWalletPaths = () => {
  const { pathname } = useLocation();
  const seller = pathname.startsWith('/seller');
  const p = seller ? paths.sellerPortal : paths.app;
  return {
    seller,
    wallet: p.wallet.getHref(),
    topup: paths.app.walletTopup.getHref(),
    topupResult: (ref) => paths.app.walletTopupResult.getHref(ref),
    sandbox: (ref) => paths.app.walletSandbox.getHref(ref),
    sepay: (ref) => paths.app.walletSepay.getHref(ref),
    /** Trang thanh toán theo cổng của giao dịch nạp (chỉ ở cổng Bidder /app). */
    gatewayPage: (gateway, ref) =>
      gateway === 'SEPAY'
        ? paths.app.walletSepay.getHref(ref)
        : paths.app.walletSandbox.getHref(ref),
    withdraw: p.walletWithdraw.getHref(),
    transactions: p.walletTransactions.getHref(),
    deposits: paths.app.deposits.getHref(),
  };
};
