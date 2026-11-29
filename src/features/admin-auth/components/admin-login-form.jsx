import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button/button';
import { hasAnyAdminRole } from '@/config/admin-nav';
import { getUserRoles } from '@/features/admin-auth/utils/admin-auth-utils';
import { getErrorMessage } from '@/lib/api-client';
import { useLogin, useLogout } from '@/lib/auth';

const schema = z.object({
  emailOrPhone: z.string().trim().min(1, 'Vui lòng nhập email quản trị'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

const inputClass =
  'h-11 w-full rounded-lg border border-[#E5E5E9] bg-white px-3.5 text-sm text-[#09080E] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20';

export const AdminLoginForm = ({ onSuccess }) => {
  const [formError, setFormError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const logout = useLogout();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { emailOrPhone: '', password: '' } });

  const login = useLogin({
    onSuccess: (user) => {
      if (!hasAnyAdminRole(getUserRoles(user))) {
        setFormError('Tài khoản không có quyền quản trị.');
        logout.mutate();
        return;
      }
      onSuccess?.(user);
    },
  });

  const onSubmit = (values) => {
    setFormError('');
    login.mutate(values, {
      onError: (error) => setFormError(getErrorMessage(error)),
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-[#ffdad6] bg-[#fff8f7] p-3 text-sm text-[#93000a]"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-lg">
            error
          </span>
          {formError}
        </div>
      )}
      <div className="space-y-1.5">
        <label htmlFor="admin-email" className="block text-sm font-semibold text-[#09080E]">
          Email quản trị
        </label>
        <input
          id="admin-email"
          type="text"
          autoComplete="username"
          placeholder="admin@auctionhub.vn"
          className={inputClass}
          {...register('emailOrPhone')}
        />
        {errors.emailOrPhone && (
          <p className="text-xs text-[#ba1a1a]">{errors.emailOrPhone.message}</p>
        )}
      </div>
      <div className="space-y-1.5">
        <label htmlFor="admin-password" className="block text-sm font-semibold text-[#09080E]">
          Mật khẩu
        </label>
        <div className="relative">
          <input
            id="admin-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Nhập mật khẩu"
            className={`${inputClass} pr-11`}
            {...register('password')}
          />
          <button
            type="button"
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#62626C]"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-xl">
              {showPassword ? 'visibility_off' : 'visibility'}
            </span>
          </button>
        </div>
        {errors.password && <p className="text-xs text-[#ba1a1a]">{errors.password.message}</p>}
      </div>
      <Button type="submit" className="w-full" isLoading={login.isPending}>
        Đăng nhập quản trị
      </Button>
    </form>
  );
};
