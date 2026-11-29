import { useNavigate } from 'react-router';

import { paths } from '@/config/paths';
import { AdminLoginForm } from '@/features/admin-auth/components/admin-login-form';

import { AdminAuthShell } from './auth-shell';

const AdminLoginRoute = () => {
  const navigate = useNavigate();
  return (
    <AdminAuthShell
      title="Đăng nhập quản trị"
      subtitle="Chỉ dành cho tài khoản quản trị viên đã được kích hoạt."
    >
      <AdminLoginForm
        onSuccess={() => navigate(paths.adminPortal.root.getHref(), { replace: true })}
      />
    </AdminAuthShell>
  );
};

export default AdminLoginRoute;
