import { Link, Navigate, Outlet, useLocation } from 'react-router';

import { AdminLayout } from '@/components/layouts/admin-layout';
import { Head } from '@/components/seo/head';
import { Spinner } from '@/components/ui/spinner/spinner';
import { canAccessAdminGroup, hasAnyAdminRole } from '@/config/admin-nav';
import { paths } from '@/config/paths';
import { getUserRoles } from '@/features/admin-auth/utils/admin-auth-utils';
import { NotificationBell } from '@/features/notifications/components/notification-bell';
import { useUser } from '@/lib/auth';

/** Nhóm chức năng theo đường dẫn: /admin/auction/** → auction, /admin/support/** → support, /admin/finance/** → finance, /admin/accounts → accounts. */
const groupOfPath = (pathname) => {
  const match = pathname.match(/^\/admin\/(auction|support|finance|accounts)(\/|$)/);
  return match ? match[1] : null;
};

const GroupForbidden = () => (
  <div className="mx-auto max-w-md rounded-2xl border border-[#E5E5E9] bg-white p-8 text-center shadow-sm">
    <Head title="Không có quyền truy cập" />
    <span aria-hidden="true" className="material-symbols-outlined text-4xl text-[#B91C1C]">
      gpp_bad
    </span>
    <h1 className="mt-2 text-xl font-bold text-[#09080E]">Không có quyền truy cập</h1>
    <p className="mt-2 text-sm text-[#62626C]">
      Vai trò quản trị của bạn không được phép truy cập chức năng này.
    </p>
    <Link
      to={paths.adminPortal.root.getHref()}
      className="mt-6 inline-flex h-11 items-center rounded-lg bg-[#FE6807] px-5 text-sm font-bold text-[#09080E]"
    >
      Về trang tổng quan
    </Link>
  </div>
);

const AdminForbidden = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] px-4">
    <Head title="Không có quyền truy cập" />
    <div className="w-full max-w-md rounded-2xl border border-[#E5E5E9] bg-white p-8 text-center shadow-sm">
      <span aria-hidden="true" className="material-symbols-outlined text-4xl text-[#B91C1C]">
        gpp_bad
      </span>
      <h1 className="mt-2 text-xl font-bold text-[#09080E]">Không có quyền truy cập</h1>
      <p className="mt-2 text-sm text-[#62626C]">
        Tài khoản của bạn không có quyền quản trị. Vui lòng đăng nhập bằng tài khoản quản trị viên.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          to={paths.home.getHref()}
          className="inline-flex h-11 items-center rounded-lg border border-[#E5E5E9] px-5 text-sm font-semibold"
        >
          Về trang chủ
        </Link>
        <Link
          to={paths.auth.login.getHref(paths.adminPortal.root.getHref())}
          className="inline-flex h-11 items-center rounded-lg bg-[#FE6807] px-5 text-sm font-bold text-[#09080E]"
        >
          Đăng nhập tài khoản khác
        </Link>
      </div>
    </div>
  </div>
);

const AdminPortalRoot = () => {
  const user = useUser();
  const location = useLocation();

  if (user.isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner size="xl" />
      </div>
    );
  }
  if (!user.data) {
    return <Navigate to={paths.auth.login.getHref(location.pathname)} replace />;
  }
  const roles = getUserRoles(user.data);
  if (!hasAnyAdminRole(roles)) {
    return <AdminForbidden />;
  }
  const group = groupOfPath(location.pathname);
  const allowed = !group || canAccessAdminGroup(roles, group);

  return (
    <AdminLayout
      roles={roles}
      headerActions={<NotificationBell viewAllHref={paths.adminPortal.notifications.getHref()} />}
    >
      {allowed ? <Outlet context={{ roles }} /> : <GroupForbidden />}
    </AdminLayout>
  );
};

export default AdminPortalRoot;
