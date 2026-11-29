import { useSearchParams } from 'react-router';

import { AdminActivationForm } from '@/features/admin-auth/components/admin-activation-form';

import { AdminAuthShell } from './auth-shell';

const AdminActivateRoute = () => {
  const [searchParams] = useSearchParams();
  return (
    <AdminAuthShell
      title="Kích hoạt tài khoản quản trị"
      subtitle="Thiết lập mật khẩu để bắt đầu sử dụng cổng quản trị."
    >
      <AdminActivationForm token={searchParams.get('token') || ''} />
    </AdminAuthShell>
  );
};

export default AdminActivateRoute;
