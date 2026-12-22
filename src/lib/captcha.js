import { useCallback, useState } from 'react';

import { env } from '@/config/env';

/** Header BE đọc token captcha (CaptchaVerifier.HEADER). */
export const CAPTCHA_HEADER = 'X-Captcha-Token';

/** Gắn header captcha vào config axios khi có token. */
export const withCaptcha = (captchaToken, config = {}) =>
  captchaToken
    ? { ...config, headers: { ...config.headers, [CAPTCHA_HEADER]: captchaToken } }
    : config;

/**
 * Trạng thái captcha cho một form. Khi chưa cấu hình VITE_TURNSTILE_SITE_KEY thì captcha tắt:
 * `ready` luôn true và không hiện widget, form chạy như cũ.
 * Token Turnstile chỉ dùng được một lần: gọi `reset()` sau mỗi lần gửi lỗi để lấy token mới.
 */
export const useCaptcha = () => {
  const enabled = Boolean(env.TURNSTILE_SITE_KEY);
  const [token, setToken] = useState(null);
  const [resetKey, setResetKey] = useState(0);

  const reset = useCallback(() => {
    setToken(null);
    setResetKey((k) => k + 1);
  }, []);

  return {
    enabled,
    token,
    ready: !enabled || Boolean(token),
    reset,
    /** Đổi giá trị sau mỗi reset: truyền làm `key` của CaptchaWidget để tạo widget mới. */
    widgetKey: resetKey,
    onToken: setToken,
  };
};
