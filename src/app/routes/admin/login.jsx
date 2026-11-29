import { Navigate, useLocation, useSearchParams } from 'react-router';

import { paths } from '@/config/paths';

/**
 * Hệ thống chỉ dùng một trang đăng nhập (/auth/login) cho mọi tài khoản.
 * Giữ đường dẫn /admin/login cho link cũ: chuyển thẳng sang trang đăng nhập chung,
 * sau khi đăng nhập tài khoản quản trị được đưa về Cổng quản trị theo role.
 */
const AdminLoginRoute = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const from = location.state?.from?.pathname;
  const redirectTo = searchParams.get('redirectTo') || from || paths.adminPortal.root.getHref();
  return <Navigate to={paths.auth.login.getHref(redirectTo)} replace />;
};

export default AdminLoginRoute;
