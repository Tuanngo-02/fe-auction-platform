import { Link, Outlet } from 'react-router';

import { SellerLayout } from '@/components/layouts/seller-layout';
import { Head } from '@/components/seo/head';
import { paths } from '@/config/paths';
import { NotificationBell } from '@/features/notifications/components/notification-bell';
import { ProtectedRoute, useUser } from '@/lib/auth';
import { Authorization, ROLES, useAuthorization } from '@/lib/authorization';

const SellerForbidden = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] px-4 py-12">
      <Head title="Không có quyền truy cập" />
      <div className="w-full max-w-md rounded-2xl border border-[#E5E5E9] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#B91C1C]/30 bg-[#FEF2F2] text-[#B91C1C]">
          <span aria-hidden="true" className="material-symbols-outlined text-3xl">
            gpp_bad
          </span>
        </div>
        <h1 className="text-xl font-bold text-[#09080E]">Không có quyền truy cập</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#62626C]">
          Tài khoản của bạn chưa có quyền Người bán để truy cập Cổng Seller. Vui lòng quay về trang
          chủ hoặc hoàn tất xác minh người bán trong hồ sơ cá nhân.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={paths.app.profile.getHref('seller')}
            className="text-sm font-semibold underline"
          >
            Xem hồ sơ xác minh
          </Link>
          <Link
            to={paths.home.getHref()}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#FE6807] px-5 text-sm font-bold text-[#09080E] transition-colors hover:bg-[#e05600]"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-lg">
              home
            </span>
            <span>Về trang chủ</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

const SellerRoleGuard = ({ children }) => {
  const user = useUser();
  const { authorities } = useAuthorization();
  const userRoles = [...authorities, ...(user.data?.roles || [])];
  const hasSellerRole = userRoles.includes(ROLES.SELLER) && !user.data?.sellerSessionNeedsRefresh;

  return (
    <Authorization policyCheck={hasSellerRole} forbiddenFallback={<SellerForbidden />}>
      {children}
    </Authorization>
  );
};

const SellerPortalRoot = () => {
  return (
    <ProtectedRoute>
      <SellerRoleGuard>
        <SellerLayout
          headerActions={
            <NotificationBell viewAllHref={paths.sellerPortal.notifications.getHref()} />
          }
        >
          <Outlet />
        </SellerLayout>
      </SellerRoleGuard>
    </ProtectedRoute>
  );
};

export default SellerPortalRoot;
