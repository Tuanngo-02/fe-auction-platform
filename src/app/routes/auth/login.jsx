import { useNavigate, useSearchParams } from 'react-router';

import { AuthLayout } from '@/components/layouts/auth-layout';
import { paths } from '@/config/paths';
import { LoginForm } from '@/features/auth/components/login-form';
import { getPostLoginPath } from '@/lib/post-login';

/** Trang đăng nhập duy nhất cho mọi tài khoản; điều hướng theo role (xem getPostLoginPath). */
const LoginRoute = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirectTo');

  return (
    <AuthLayout title="Đăng nhập" breadcrumbLabel="Đăng nhập tài khoản">
      <LoginForm
        registerHref={paths.auth.register.getHref(redirectTo)}
        onSuccess={(user) => navigate(getPostLoginPath(user, redirectTo), { replace: true })}
      />
    </AuthLayout>
  );
};

export default LoginRoute;
