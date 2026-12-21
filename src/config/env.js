const raw = import.meta.env;

export const env = {
  APP_NAME: raw.VITE_APP_NAME || 'Đấu giá trực tuyến',
  API_URL: raw.VITE_APP_API_URL || '/api',
  /** Site key Cloudflare Turnstile; để trống = tắt captcha ở FE. */
  TURNSTILE_SITE_KEY: raw.VITE_TURNSTILE_SITE_KEY || '',
};
