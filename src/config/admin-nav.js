import { paths } from '@/config/paths';

export const ADMIN_ROLES = [
  'ROLE_SUPER_ADMIN',
  'ROLE_SYSTEM_ADMIN',
  'ROLE_AUCTION_ADMIN',
  'ROLE_FINANCE_ADMIN',
  'ROLE_SUPPORT_ADMIN',
];

export const ADMIN_ROLE_LABELS = {
  ROLE_SUPER_ADMIN: 'Quản trị viên tổng',
  ROLE_SYSTEM_ADMIN: 'Quản trị hệ thống',
  ROLE_AUCTION_ADMIN: 'Quản trị đấu giá',
  ROLE_FINANCE_ADMIN: 'Quản trị tài chính',
  ROLE_SUPPORT_ADMIN: 'Quản trị hỗ trợ',
};

const OVERVIEW_ITEM = {
  key: 'overview',
  name: 'Tổng quan',
  to: paths.adminPortal.root.getHref(),
  icon: 'dashboard',
  end: true,
};

/**
 * Nhóm navbar của từng Admin riêng. Admin chung (ROLE_SUPER_ADMIN) nhận hợp của tất cả nhóm.
 * Nhóm System/Finance (phần việc của thành viên khác) sẽ được bổ sung vào đây khi có.
 */
export const ADMIN_NAV_GROUPS = [
  {
    key: 'accounts',
    title: 'Quản trị hệ thống',
    roles: ['ROLE_SUPER_ADMIN'],
    items: [
      {
        key: 'accounts',
        name: 'Quản lý tài khoản',
        to: paths.adminPortal.accounts.getHref(),
        icon: 'manage_accounts',
        end: true,
      },
      {
        key: 'seller-verifications',
        name: 'Xác minh người bán',
        to: paths.adminPortal.sellerVerifications.getHref(),
        icon: 'verified_user',
      },
    ],
  },
  {
    key: 'auction',
    title: 'Quản trị đấu giá',
    roles: ['ROLE_AUCTION_ADMIN'],
    items: [
      {
        key: 'auction-products',
        name: 'Kiểm duyệt sản phẩm',
        to: paths.adminPortal.auctionProducts.getHref(),
        icon: 'fact_check',
      },
      {
        key: 'auction-auctions',
        name: 'Danh sách phiên đấu giá',
        to: paths.adminPortal.auctionAuctions.getHref(),
        icon: 'gavel',
      },
      {
        key: 'categories',
        name: 'Danh mục sản phẩm',
        to: paths.adminPortal.categories.getHref(),
        icon: 'category',
      },
      {
        key: 'fraud-alerts',
        name: 'Cảnh báo bất thường',
        to: paths.adminPortal.fraudAlerts.getHref(),
        icon: 'warning',
      },
      {
        key: 'reports',
        name: 'Báo cáo vi phạm',
        to: paths.adminPortal.reports.getHref(),
        icon: 'flag',
      },
      {
        key: 'statistics',
        name: 'Thống kê',
        to: paths.adminPortal.statistics.getHref(),
        icon: 'monitoring',
      },
    ],
  },
  {
    key: 'finance',
    title: 'Quản trị tài chính',
    roles: ['ROLE_FINANCE_ADMIN'],
    items: [
      {
        key: 'finance-overview',
        name: 'Tổng quan tài chính',
        to: paths.adminPortal.financeOverview.getHref(),
        icon: 'account_balance',
        end: true,
      },
      {
        key: 'finance-topups',
        name: 'Giao dịch nạp tiền',
        to: paths.adminPortal.financeTopups.getHref(),
        icon: 'add_card',
      },
      {
        key: 'finance-withdrawals',
        name: 'Yêu cầu rút tiền',
        to: paths.adminPortal.financeWithdrawals.getHref(),
        icon: 'payments',
      },
      {
        key: 'finance-deposits',
        name: 'Quản lý tiền đặt trước',
        to: paths.adminPortal.financeDeposits.getHref(),
        icon: 'lock',
      },
      {
        key: 'finance-payments',
        name: 'Thanh toán đấu giá',
        to: paths.adminPortal.financePayments.getHref(),
        icon: 'receipt_long',
      },
      {
        key: 'finance-revenue',
        name: 'Phí & Doanh thu',
        to: paths.adminPortal.financeRevenue.getHref(),
        icon: 'trending_up',
      },
      {
        key: 'finance-fee-policy',
        name: 'Chính sách phí',
        to: paths.adminPortal.financeFeePolicy.getHref(),
        icon: 'tune',
      },
      {
        key: 'finance-transactions',
        name: 'Toàn bộ giao dịch',
        to: paths.adminPortal.financeTransactions.getHref(),
        icon: 'swap_horiz',
      },
      {
        key: 'finance-abnormal',
        name: 'Giao dịch bất thường',
        to: paths.adminPortal.financeAbnormal.getHref(),
        icon: 'report_problem',
      },
      {
        key: 'finance-refunds',
        name: 'Yêu cầu hoàn tiền',
        to: paths.adminPortal.financeRefunds.getHref(),
        icon: 'undo',
      },
    ],
  },
  {
    key: 'support',
    title: 'Hỗ trợ khách hàng',
    roles: ['ROLE_SUPPORT_ADMIN'],
    items: [
      {
        key: 'support-complaints',
        name: 'Tiếp nhận khiếu nại',
        to: paths.adminPortal.supportComplaints.getHref(),
        icon: 'support_agent',
      },
    ],
  },
];

export const hasAnyAdminRole = (roles = []) => roles.some((role) => ADMIN_ROLES.includes(role));

export const isSuperAdmin = (roles = []) => roles.includes('ROLE_SUPER_ADMIN');

/** Các nhóm navbar mà user được thấy (hợp theo role; Super Admin thấy tất cả). */
export const getAdminNavGroups = (roles = []) => {
  if (isSuperAdmin(roles)) return ADMIN_NAV_GROUPS;
  return ADMIN_NAV_GROUPS.filter((group) => group.roles.some((role) => roles.includes(role)));
};

/** Danh sách mục navbar phẳng: "Tổng quan" đứng đầu đúng 1 lần, sau đó các nhóm. */
export const getAdminNav = (roles = []) => {
  const groups = getAdminNavGroups(roles);
  return {
    overview: OVERVIEW_ITEM,
    groups,
    showGroupTitles: groups.length > 1,
  };
};

export const canAccessAdminGroup = (roles = [], groupKey) =>
  getAdminNavGroups(roles).some((group) => group.key === groupKey);
