import { act, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { LoginForm } from './login-form';

vi.mock('@/config/env', () => ({
  env: { APP_NAME: 'Test', API_URL: '/api', TURNSTILE_SITE_KEY: 'site-key-test' },
}));

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn(), post: vi.fn() },
  getErrorMessage: (e) => e?.response?.data?.message ?? e?.message,
}));

/** Giả lập window.turnstile: giữ callback của widget để test tự "giải" captcha. */
const fakeTurnstile = () => {
  const widgets = [];
  window.turnstile = {
    render: vi.fn((_el, opts) => {
      widgets.push(opts);
      return `w${widgets.length}`;
    }),
    remove: vi.fn(),
  };
  return {
    widgets,
    solve: (token) => act(() => widgets.at(-1).callback(token)),
  };
};

const fillAndSubmit = async (user) => {
  await user.type(screen.getByLabelText(/Email hoặc Số điện thoại/), 'user@example.com');
  await user.type(screen.getByLabelText(/Mật khẩu/), 'Password123!');
};

describe('LoginForm khi bật captcha', () => {
  let turnstile;

  beforeEach(() => {
    vi.clearAllMocks();
    turnstile = fakeTurnstile();
  });

  afterEach(() => {
    delete window.turnstile;
  });

  it('khóa nút đăng nhập tới khi có token, rồi gửi token trong header', async () => {
    api.post.mockResolvedValue({ data: { accessToken: 'jwt-1' } });
    api.get.mockResolvedValue({ data: { userId: 1 } });

    const { user } = renderWithProviders(<LoginForm onSuccess={vi.fn()} registerHref="/r" />);
    await fillAndSubmit(user);

    const submit = screen.getByRole('button', { name: 'Đăng nhập' });
    expect(submit).toBeDisabled();
    await waitFor(() => expect(window.turnstile.render).toHaveBeenCalled());
    expect(turnstile.widgets[0].sitekey).toBe('site-key-test');

    await turnstile.solve('tok-1');
    expect(submit).toBeEnabled();
    await user.click(submit);

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith(
        '/auth/login',
        { emailOrPhone: 'user@example.com', password: 'Password123!' },
        { skipErrorNotification: true, headers: { 'X-Captcha-Token': 'tok-1' } },
      ),
    );
  });

  it('gửi lỗi thì tạo lại widget để lấy token mới (token chỉ dùng một lần)', async () => {
    api.post.mockRejectedValue({
      response: { status: 400, data: { message: 'error.captchainvalid' } },
    });

    const { user } = renderWithProviders(<LoginForm onSuccess={vi.fn()} registerHref="/r" />);
    await fillAndSubmit(user);
    await waitFor(() => expect(window.turnstile.render).toHaveBeenCalledTimes(1));
    await turnstile.solve('tok-1');
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));

    await waitFor(() => expect(window.turnstile.render).toHaveBeenCalledTimes(2));
    expect(window.turnstile.remove).toHaveBeenCalledWith('w1');
    expect(screen.getByRole('button', { name: 'Đăng nhập' })).toBeDisabled();
  });

  it('token hết hạn thì khóa lại nút đăng nhập', async () => {
    const { user } = renderWithProviders(<LoginForm onSuccess={vi.fn()} registerHref="/r" />);
    await fillAndSubmit(user);
    await waitFor(() => expect(window.turnstile.render).toHaveBeenCalled());
    await turnstile.solve('tok-1');
    expect(screen.getByRole('button', { name: 'Đăng nhập' })).toBeEnabled();

    await act(() => turnstile.widgets[0]['expired-callback']());
    expect(screen.getByRole('button', { name: 'Đăng nhập' })).toBeDisabled();
  });
});
