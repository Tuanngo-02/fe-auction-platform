import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { ForgotPasswordForm } from './forgot-password-form';
import { VerifyOtpForm } from './verify-otp-form';

const { env } = vi.hoisted(() => ({
  env: { APP_NAME: 'Test', API_URL: '/api', TURNSTILE_SITE_KEY: '' },
}));
vi.mock('@/config/env', () => ({ env }));
vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn(), post: vi.fn() },
  getErrorMessage: (e) => e?.message,
}));

const flush = () => act(() => vi.advanceTimersByTimeAsync(0));
const wait = (ms) => act(() => vi.advanceTimersByTimeAsync(ms));
const click = async (name) => {
  fireEvent.click(screen.getByRole('button', { name }));
  await flush();
};
const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('Gửi lại OTP', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    env.TURNSTILE_SITE_KEY = '';
    api.post.mockResolvedValue({ data: {} });
  });

  afterEach(() => {
    vi.useRealTimers();
    delete window.turnstile;
  });

  it('đăng ký: chờ 60 giây mới gửi lại được, gửi xong xóa mã cũ và đếm lại', async () => {
    renderWithProviders(<VerifyOtpForm defaultEmail="a@example.com" />);
    expect(screen.getByRole('button', { name: 'Gửi lại sau 60 giây' })).toBeDisabled();

    await wait(59_000);
    expect(screen.getByRole('button', { name: 'Gửi lại sau 1 giây' })).toBeDisabled();
    await wait(1_000);

    type('Mã OTP', '111111');
    await click('Gửi lại mã');

    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith(
      '/auth/resend-verify-email-otp',
      { emailOrPhone: 'a@example.com' },
      { skipErrorNotification: true },
    );
    expect(screen.getByRole('status')).toHaveTextContent('Đã gửi mã mới');
    expect(screen.getByLabelText('Mã OTP')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Gửi lại sau 60 giây' })).toBeDisabled();
  });

  it('đăng ký: gửi lại lỗi thì báo lỗi, giữ mã đang nhập và cho bấm lại', async () => {
    renderWithProviders(<VerifyOtpForm defaultEmail="a@example.com" />);
    await wait(60_000);
    type('Mã OTP', '111111');
    api.post.mockRejectedValueOnce(new Error('Bạn đã yêu cầu quá nhiều mã OTP'));
    await click('Gửi lại mã');

    expect(screen.getByRole('alert')).toHaveTextContent('Bạn đã yêu cầu quá nhiều mã OTP');
    expect(screen.getByLabelText('Mã OTP')).toHaveValue('111111');
    expect(screen.getByRole('button', { name: 'Gửi lại mã' })).toBeEnabled();
  });

  it('quên mật khẩu: mỗi lần gửi dùng một token captcha mới', async () => {
    env.TURNSTILE_SITE_KEY = 'site-key-test';
    const widgets = [];
    window.turnstile = {
      render: vi.fn((_el, opts) => widgets.push(opts)),
      remove: vi.fn(),
    };
    const solve = (token) => act(() => widgets.at(-1).callback(token));

    renderWithProviders(<ForgotPasswordForm />);
    await flush();
    type('Email', 'a@example.com');
    solve('token-1');
    await click('Gửi mã OTP');

    expect(screen.getByLabelText('Mã OTP')).toHaveValue('');
    await wait(60_000);
    // Token cũ đã dùng: chưa giải captcha mới thì chưa gửi lại được.
    expect(screen.getByRole('button', { name: 'Gửi lại mã' })).toBeDisabled();
    solve('token-2');
    await click('Gửi lại mã');

    const sends = api.post.mock.calls.filter(([url]) => url === '/auth/forgot-password/send-otp');
    expect(
      sends.map(([, body, config]) => [body.email, config.headers['X-Captcha-Token']]),
    ).toEqual([
      ['a@example.com', 'token-1'],
      ['a@example.com', 'token-2'],
    ]);
    expect(screen.getByRole('status')).toHaveTextContent('Đã gửi mã mới');
  });
});
