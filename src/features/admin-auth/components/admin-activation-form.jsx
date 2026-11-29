import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useActivateAdminAccount, useActivationToken } from '@/features/admin-auth/api/admin-auth';
import { activationSchema } from '@/features/admin-auth/utils/admin-auth-utils';
import { getErrorMessage } from '@/lib/api-client';

const inputClass =
  'h-11 w-full rounded-lg border border-[#E5E5E9] bg-white px-3.5 text-sm text-[#09080E] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20';

const StateCard = ({ icon, tone, title, children }) => (
  <div className="text-center">
    <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ${tone}`}>
      <span aria-hidden="true" className="material-symbols-outlined text-3xl">
        {icon}
      </span>
    </div>
    <h2 className="text-lg font-bold text-[#09080E]">{title}</h2>
    <div className="mt-2 text-sm text-[#62626C]">{children}</div>
    <Link
      to={paths.auth.login.getHref(paths.adminPortal.root.getHref())}
      className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-[#FE6807] px-5 text-sm font-bold text-[#09080E]"
    >
      Về trang đăng nhập
    </Link>
  </div>
);

export const AdminActivationForm = ({ token }) => {
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState('');
  const tokenQuery = useActivationToken(token);
  const activate = useActivateAdminAccount({ onSuccess: () => setDone(true) });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(activationSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  if (!token || tokenQuery.isError || (tokenQuery.data && tokenQuery.data.valid === false)) {
    return (
      <StateCard icon="link_off" tone="bg-[#FEF2F2] text-[#B91C1C]" title="Liên kết không hợp lệ">
        Liên kết kích hoạt không tồn tại, đã hết hạn hoặc đã được sử dụng. Vui lòng liên hệ quản trị
        hệ thống để được cấp lại.
      </StateCard>
    );
  }

  if (tokenQuery.isLoading) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    );
  }

  if (done) {
    return (
      <StateCard icon="verified" tone="bg-[#F0FDF4] text-[#166534]" title="Kích hoạt thành công">
        Tài khoản quản trị đã được kích hoạt. Bạn có thể đăng nhập bằng mật khẩu vừa thiết lập.
      </StateCard>
    );
  }

  const onSubmit = (values) => {
    setFormError('');
    activate.mutate(
      { activationToken: token, ...values },
      { onError: (error) => setFormError(getErrorMessage(error)) },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] p-4 text-sm">
        <p className="text-[#62626C]">Tài khoản được mời</p>
        <p className="font-semibold text-[#09080E]">{tokenQuery.data?.fullName}</p>
        <p className="text-[#62626C]">{tokenQuery.data?.email}</p>
      </div>
      {formError && (
        <p role="alert" className="rounded-lg bg-[#fff8f7] p-3 text-sm text-[#93000a]">
          {formError}
        </p>
      )}
      <div className="space-y-1.5">
        <label htmlFor="admin-new-password" className="block text-sm font-semibold">
          Mật khẩu mới
        </label>
        <input
          id="admin-new-password"
          type="password"
          autoComplete="new-password"
          className={inputClass}
          {...register('newPassword')}
        />
        {errors.newPassword && (
          <p className="text-xs text-[#ba1a1a]">{errors.newPassword.message}</p>
        )}
      </div>
      <div className="space-y-1.5">
        <label htmlFor="admin-confirm-password" className="block text-sm font-semibold">
          Xác nhận mật khẩu
        </label>
        <input
          id="admin-confirm-password"
          type="password"
          autoComplete="new-password"
          className={inputClass}
          {...register('confirmPassword')}
        />
        {errors.confirmPassword && (
          <p className="text-xs text-[#ba1a1a]">{errors.confirmPassword.message}</p>
        )}
      </div>
      <ul className="space-y-1 text-xs text-[#62626C]">
        <li>• Tối thiểu 8 ký tự, gồm chữ hoa, chữ thường và chữ số</li>
      </ul>
      <Button type="submit" className="w-full" isLoading={activate.isPending}>
        Kích hoạt tài khoản
      </Button>
    </form>
  );
};
