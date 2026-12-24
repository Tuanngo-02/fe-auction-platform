import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { RegisterForm } from './register-form';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn(), post: vi.fn() },
  getErrorMessage: (e) => e?.message,
}));

describe('RegisterForm', () => {
  it('phải tích đồng ý quy chế mới đăng ký được tài khoản', async () => {
    api.post.mockResolvedValue({ data: {} });
    const { user } = renderWithProviders(<RegisterForm loginHref="/auth/login" />);

    await user.type(screen.getByLabelText(/Họ và tên/), 'Nguyen Van A');
    await user.type(screen.getByLabelText(/Địa chỉ email/), 'a@example.com');
    await user.type(screen.getByLabelText(/Số điện thoại/), '0905123456');
    await user.type(screen.getByLabelText(/^Mật khẩu/), 'matkhau1');
    await user.type(screen.getByLabelText(/Xác nhận mật khẩu/), 'matkhau1');

    const submit = screen.getByRole('button', { name: /Đăng ký tài khoản/ });
    expect(submit).toBeDisabled();
    expect(screen.getByRole('link', { name: 'Quy chế đấu giá' })).toHaveAttribute('href', '/rules');
    expect(screen.getByRole('link', { name: 'Điều khoản sử dụng' })).toHaveAttribute(
      'href',
      '/terms',
    );

    await user.click(screen.getByRole('checkbox'));
    await user.click(submit);

    await waitFor(() => expect(api.post).toHaveBeenCalled());
    expect(api.post.mock.calls[0][0]).toBe('/auth/register');
    expect(api.post.mock.calls[0][1]).toMatchObject({
      email: 'a@example.com',
      agreedToTerms: true,
    });
  });
});
