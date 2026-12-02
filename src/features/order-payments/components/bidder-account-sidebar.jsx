import { Link } from 'react-router';

import { paths } from '@/config/paths';
import { useUser } from '@/lib/auth';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/format';

export const BidderAccountSidebar = ({ activeKey }) => {
  const userQuery = useUser();
  const u = userQuery.data || {};
  const initials = (u.fullName || u.login || 'ND')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const auctionLinks = [
    {
      key: 'participations',
      label: 'Các phiên đã tham gia',
      icon: 'gavel',
      to: paths.app.bidding.participated.getHref(),
    },
    {
      key: 'history',
      label: 'Lịch sử đấu giá cá nhân',
      icon: 'history',
      to: paths.app.bidding.history.getHref(),
    },
    {
      key: 'results',
      label: 'Kết quả đấu giá của tôi',
      icon: 'emoji_events',
      to: paths.app.bidding.results.getHref(),
    },
    {
      key: 'watchlist',
      label: 'Danh sách phiên yêu thích',
      icon: 'bookmark',
      to: paths.app.bidding.watchlist.getHref(),
    },
    {
      key: 'orders',
      label: 'Đơn hàng của tôi',
      icon: 'shopping_bag',
      to: paths.app.orders.getHref(),
    },
    {
      key: 'wallet',
      label: 'Ví ký quỹ & thanh toán',
      icon: 'account_balance_wallet',
      to: paths.app.wallet.getHref(),
    },
  ];

  const profileLinks = [
    { key: 'overview', label: 'Hồ sơ cá nhân', icon: 'person', to: paths.app.profile.getHref() },
    {
      key: 'addresses',
      label: 'Sổ địa chỉ',
      icon: 'location_on',
      to: `${paths.app.profile.getHref()}?tab=addresses`,
    },
    {
      key: 'seller',
      label: 'Xác minh người bán',
      icon: 'verified_user',
      badge: 'Nâng cấp',
      to: `${paths.app.profile.getHref()}?tab=seller`,
    },
  ];

  return (
    <aside className="space-y-5 lg:col-span-3">
      {/* Bidder Summary & Escrow Card (Stitch) */}
      <div className="rounded-xl border border-[#E5E5E9] bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3 border-b border-[#E5E5E9] pb-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FE6807] text-base font-bold text-[#09080E] ring-2 ring-[#09080E]">
            {initials}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-[#09080E]">
              {u.fullName || u.login || 'Người dùng'}
            </h3>
            <p className="font-mono text-[11px] text-[#62626C]">Mã: BID-{u.userId ?? '—'}</p>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Đang hoạt động
            </p>
          </div>
        </div>

        <div className="mt-3 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3">
          <div className="flex items-center justify-between text-[11px] font-medium text-[#62626C]">
            <span>Ví ký quỹ khả dụng</span>
            <Link
              to={paths.app.walletTopup.getHref()}
              className="font-bold text-[#FE6807] hover:underline"
            >
              + Nạp thêm
            </Link>
          </div>
          <div className="mt-1 font-mono text-base font-bold text-[#09080E]">
            {formatCurrency(u.availableBalance ?? 0)}
          </div>
          <div className="mt-1.5 flex items-center justify-between border-t border-[#E5E5E9] pt-1.5 text-[10px] text-[#62626C]">
            <span>Đang phong tỏa cọc:</span>
            <span className="font-mono font-semibold text-[#854D0E]">
              {formatCurrency(u.lockedDeposit ?? 0)}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Groups */}
      <div className="divide-y divide-[#E5E5E9] overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-sm">
        <div className="p-3">
          <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
            Đấu giá của tôi
          </p>
          <nav className="mt-2 space-y-1">
            {auctionLinks.map((item) => {
              const isActive = item.key === activeKey;
              return (
                <Link
                  key={item.key}
                  to={item.to}
                  className={cn(
                    'flex items-center justify-between rounded-lg px-3 py-2 text-xs transition-colors',
                    isActive
                      ? 'border-l-4 border-[#FE6807] bg-[#FFF1E8] font-bold text-[#FE6807]'
                      : 'text-[#09080E] hover:bg-[#F7F7F5]',
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        'material-symbols-outlined text-[18px]',
                        isActive ? 'text-[#FE6807]' : 'text-[#62626C]',
                      )}
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-3">
          <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
            Hồ sơ &amp; Bảo mật
          </p>
          <nav className="mt-2 space-y-1">
            {profileLinks.map((item) => (
              <Link
                key={item.key}
                to={item.to}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-xs text-[#62626C] transition-colors hover:bg-[#F7F7F5] hover:text-[#09080E]"
              >
                <span className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span className="rounded border border-amber-500/20 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </aside>
  );
};
