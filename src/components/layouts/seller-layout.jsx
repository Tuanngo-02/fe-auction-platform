import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';

import { paths } from '@/config/paths';
import { useLogout, useUser } from '@/lib/auth';
import { cn } from '@/utils/cn';

const SELLER_NAV_ITEMS = [
  {
    name: 'Tổng quan',
    to: paths.sellerPortal.root.getHref(),
    icon: 'dashboard',
    end: true,
  },
  {
    name: 'Sản phẩm của tôi',
    to: paths.sellerPortal.products.getHref(),
    icon: 'inventory_2',
  },
  {
    name: 'Phiên đấu giá',
    to: paths.sellerPortal.auctions.getHref(),
    icon: 'gavel',
  },
  {
    name: 'Đơn hàng bán',
    to: paths.sellerPortal.orders.getHref(),
    icon: 'receipt_long',
  },
  {
    name: 'Doanh thu',
    to: paths.sellerPortal.revenue.getHref(),
    icon: 'account_balance_wallet',
  },
  {
    name: 'Ví của tôi',
    to: paths.sellerPortal.wallet.getHref(),
    icon: 'wallet',
  },
  {
    name: 'Hỗ trợ & khiếu nại',
    to: paths.sellerPortal.complaints.getHref(),
    icon: 'support_agent',
  },
];

export const SellerLayout = ({ children, headerActions }) => {
  const user = useUser();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const logout = useLogout({
    onSuccess: () => navigate(paths.home.getHref(), { replace: true }),
  });

  const displayName =
    user.data?.fullName || user.data?.firstName || user.data?.email || 'Người bán';
  const email = user.data?.email || '';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .slice(-2)
    .join('')
    .toUpperCase();

  const renderNavLinks = (onItemClick) => (
    <nav aria-label="Điều hướng người bán" className="flex flex-col gap-1.5">
      {SELLER_NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onItemClick}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
              isActive
                ? 'border-l-4 border-[#ffb595] bg-[#FE6807] font-bold text-[#09080E] shadow-xs'
                : 'font-medium text-[#dadad8] hover:bg-white/10 hover:text-white',
            )
          }
        >
          {({ isActive }) => (
            <>
              <span
                aria-hidden="true"
                className={cn('material-symbols-outlined text-[20px]', isActive && 'filled-symbol')}
              >
                {item.icon}
              </span>
              <span>{item.name}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F7F5] text-[#09080E]">
      {/* Header tối đồng bộ AuctionHub */}
      <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-[#2f3039] text-white">
        <div className="flex h-full items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Mở menu điều hướng"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-2xl">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>

            <Link to={paths.sellerPortal.root.getHref()} className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FE6807] text-[#09080E] shadow-xs">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined filled-symbol text-xl"
                >
                  gavel
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-extrabold tracking-tight text-white">
                  Auction<span className="text-[#FE6807]">Hub</span>
                </span>
                <span className="hidden rounded border border-white/15 bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/85 sm:inline">
                  Seller Portal
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={paths.home.getHref()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#FE6807] hover:bg-[#FE6807]/15 hover:text-[#ffb595]"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-base">
                swap_horiz
              </span>
              <span className="hidden sm:inline">Chuyển sang giao diện Bidder</span>
              <span className="sm:hidden">Bidder</span>
            </Link>

            {headerActions}

            <div className="hidden h-6 w-px bg-white/15 md:block" />

            <div className="hidden items-center gap-2.5 md:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FE6807]/60 bg-[#09080E] text-xs font-bold text-[#FE6807]">
                {initials || 'SL'}
              </div>
              <div className="flex max-w-[180px] flex-col text-left">
                <span className="truncate text-sm font-semibold leading-tight text-white">
                  {displayName}
                </span>
                {email && <span className="truncate text-[11px] text-white/65">{email}</span>}
              </div>
            </div>

            <button
              type="button"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#FE6807] hover:text-[#FE6807] disabled:opacity-50"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-base">
                logout
              </span>
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      <div className="relative flex flex-1">
        {/* Desktop Left Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#1f2024] bg-[#09080E] p-4 text-white lg:flex">
          <div className="flex flex-col gap-4">
            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-white/50">
              Kênh Người Bán
            </p>
            {renderNavLinks(undefined)}
          </div>

          <div className="mt-6 rounded-xl border border-[#26252e] bg-[#15141c] p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#FE6807] bg-[#ffdbcd] text-[#a23f00]">
                <span aria-hidden="true" className="material-symbols-outlined text-xl">
                  storefront
                </span>
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">{displayName}</p>
                <p className="text-[11px] font-medium text-[#4ade80]">Tài khoản Người bán</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile Drawer Sidebar */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#09080E]/60 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col justify-between bg-[#09080E] p-4 text-white shadow-2xl">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FE6807] text-[#09080E]">
                      <span
                        aria-hidden="true"
                        className="material-symbols-outlined filled-symbol text-lg"
                      >
                        gavel
                      </span>
                    </div>
                    <span className="text-base font-extrabold">
                      Auction<span className="text-[#FE6807]">Hub</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Đóng menu điều hướng"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white"
                  >
                    <span aria-hidden="true" className="material-symbols-outlined text-xl">
                      close
                    </span>
                  </button>
                </div>

                {renderNavLinks(() => setMobileMenuOpen(false))}
              </div>

              <div className="border-t border-white/10 pt-3">
                <p className="truncate text-xs font-semibold text-white">{displayName}</p>
                {email && <p className="truncate text-[11px] text-white/60">{email}</p>}
              </div>
            </aside>
          </div>
        )}

        {/* Main Content Canvas */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
};
