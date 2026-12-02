import { useState } from 'react';

import { ConfirmDialog } from '@/components/ui/dialog/confirm-dialog';
import { useCreateAccount } from '@/features/admin-accounts/api/admin-accounts';
import {
  DEFAULT_ASSIGNABLE_ROLES,
  roleLabel,
  validateAccountForm,
} from '@/features/admin-accounts/utils/account-meta';
import { getErrorMessage } from '@/lib/api-client';

const inputClass =
  'h-10 w-full rounded-lg border border-[#E5E5E9] bg-white px-3.5 text-sm text-[#09080E] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20';

const EMPTY = { fullName: '', email: '', phone: '', role: '', sendEmail: true };

const Field = ({ label, required, error, htmlFor, children }) => (
  <div className="space-y-1.5">
    <label htmlFor={htmlFor} className="text-sm font-semibold text-[#09080E]">
      {label}
      {required && <span className="text-[#B91C1C]"> *</span>}
    </label>
    {children}
    {error && <p className="text-xs text-[#B91C1C]">{error}</p>}
  </div>
);

export const CreateAccountDialog = ({ isOpen, onClose, onCreated, roles, mailConfigured }) => {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const assignableRoles = roles?.length ? roles : DEFAULT_ASSIGNABLE_ROLES;

  const create = useCreateAccount({
    successMessage: 'Đã tạo tài khoản',
    onSuccess: (data) => {
      setForm(EMPTY);
      setErrors({});
      onCreated?.(data);
    },
    onError: (error) => setSubmitError(getErrorMessage(error)),
  });

  const set = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setSubmitError('');
  };

  const close = () => {
    if (create.isPending) return;
    setForm(EMPTY);
    setErrors({});
    setSubmitError('');
    onClose?.();
  };

  const submit = () => {
    const nextErrors = validateAccountForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    create.mutate({
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null,
      role: form.role,
      sendEmail: form.sendEmail,
    });
  };

  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={close}
      onConfirm={submit}
      title="Tạo tài khoản mới"
      description="Người được tạo sẽ nhận liên kết kích hoạt để tự đặt mật khẩu (hiệu lực 24 giờ)."
      confirmText="Tạo tài khoản"
      variant="primary"
      icon="person_add"
      isLoading={create.isPending}
    >
      <form
        className="space-y-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <Field label="Họ và tên" required error={errors.fullName} htmlFor="acc-fullname">
          <input
            id="acc-fullname"
            value={form.fullName}
            onChange={set('fullName')}
            placeholder="Nguyễn Văn A"
            className={inputClass}
          />
        </Field>
        <Field label="Email đăng nhập" required error={errors.email} htmlFor="acc-email">
          <input
            id="acc-email"
            type="email"
            value={form.email}
            onChange={set('email')}
            placeholder="ten@auctionhub.vn"
            className={inputClass}
          />
        </Field>
        <Field label="Số điện thoại" error={errors.phone} htmlFor="acc-phone">
          <input
            id="acc-phone"
            value={form.phone}
            onChange={set('phone')}
            placeholder="Không bắt buộc"
            className={inputClass}
          />
        </Field>
        <Field label="Vai trò" required error={errors.role} htmlFor="acc-role">
          <select id="acc-role" value={form.role} onChange={set('role')} className={inputClass}>
            <option value="">— Chọn vai trò —</option>
            {assignableRoles.map((role) => (
              <option key={role} value={role}>
                {roleLabel(role)}
              </option>
            ))}
          </select>
          {form.role === 'ROLE_SELLER' && (
            <p className="text-xs text-[#62626C]">Người bán được cấp kèm quyền người mua.</p>
          )}
        </Field>
        <label className="flex items-start gap-2 text-sm text-[#09080E]">
          <input
            type="checkbox"
            checked={form.sendEmail}
            onChange={set('sendEmail')}
            className="mt-0.5 accent-[#FE6807]"
          />
          <span>
            Gửi liên kết kích hoạt qua email
            {mailConfigured === false && (
              <span className="block text-xs text-[#854D0E]">
                Máy chủ chưa cấu hình email, hãy sao chép liên kết và gửi thủ công.
              </span>
            )}
          </span>
        </label>
        {submitError && (
          <p
            role="alert"
            className="rounded-lg border border-[#ffdad6] bg-[#fff8f7] px-3 py-2 text-sm text-[#93000a]"
          >
            {submitError}
          </p>
        )}
        <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
      </form>
    </ConfirmDialog>
  );
};
