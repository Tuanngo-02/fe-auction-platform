import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';

import { ADMIN_ROLE_LABELS, getAdminNav } from '@/config/admin-nav';
import { paths } from '@/config/paths';
import { useLogout, useUser } from '@/lib/auth';
import { cn } from '@/utils/cn';

const NavItem = ({ item, onClick }) => (
  <NavLink
    to={item.to}
    end={item.end}
    onClick={onClick}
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
);

export const AdminLayout = ({ children, headerActions, roles = [] }) => {
  const user = useUser();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const logout = useLogout({
    onSuccess: () => navigate(paths.adminPortal.login.getHref(), { replace: true }),
  });

  const nav = getAdminNav(roles);
  const displayName =
    user.data?.fullName || user.data?.firstName || user.data?.email || 'Quản trị viên';
  const roleLabel =
    roles
      .map((role) => ADMIN_ROLE_LABELS[role])
      .filter(Boolean)
      .join(' · ') || 'Quản trị viên';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .slice(-2)
    .join('')
    .toUpperCase();

  const renderNav = (onItemClick) => (
    <nav aria-label="Điều hướng quản trị" className="flex flex-col gap-1.5">
      <NavItem item={nav.overview} onClick={onItemClick} />
      {nav.groups.map((group) => (
        <div key={group.key} className="mt-3 flex flex-col gap-1.5">
          {nav.showGroupTitles && (
            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-white/45">
              {group.title}
            </p>
          )}
          {group.items.map((item) => (
            <NavItem key={item.key} item={item} onClick={onItemClick} />
          ))}
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F7F5] text-[#09080E]">
      <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-[#2f3039] text-white">
        <div className="flex h-full items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Mở menu điều hướng"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white lg:hidden"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-2xl">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
            <Link to={paths.adminPortal.root.getHref()} className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FE6807] text-[#09080E]">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined filled-symbol text-xl"
                >
                  admin_panel_settings
                </span>
              </div>
              <span className="text-lg font-extrabold tracking-tight text-white">
                Auction<span className="text-[#FE6807]">Hub</span>
              </span>
              <span className="hidden rounded border border-white/15 bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/85 sm:inline">
                Admin Console
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            {headerActions}
            <div className="hidden h-6 w-px bg-white/15 md:block" />
            <div className="hidden items-center gap-2.5 md:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FE6807]/60 bg-[#09080E] text-xs font-bold text-[#FE6807]">
                {initials || 'AD'}
              </div>
              <div className="flex max-w-[220px] flex-col text-left">
                <span className="truncate text-sm font-semibold leading-tight text-white">
                  {displayName}
                </span>
                <span className="truncate text-[11px] text-[#ffb595]">{roleLabel}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#FE6807] hover:text-[#FE6807] disabled:opacity-50"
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
        <aside className="hidden w-64 shrink-0 flex-col border-r border-[#1f2024] bg-[#09080E] p-4 text-white lg:flex">
          <p className="mb-4 px-3 text-[11px] font-bold uppercase tracking-wider text-white/50">
            Bảng điều khiển
          </p>
          {renderNav(undefined)}
        </aside>

        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#09080E]/60"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[#09080E] p-4 text-white shadow-2xl">
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-base font-extrabold">
                  Auction<span className="text-[#FE6807]">Hub</span> Admin
                </span>
                <button
                  type="button"
                  aria-label="Đóng menu điều hướng"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg p-1 text-white/70 hover:bg-white/10"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-xl">
                    close
                  </span>
                </button>
              </div>
              {renderNav(() => setMobileMenuOpen(false))}
            </aside>
          </div>
        )}

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
};
