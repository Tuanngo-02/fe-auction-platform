import axios from 'axios';

import { env } from '@/config/env';
import { storage } from '@/lib/storage';
import { useNotifications } from '@/stores/notifications';

/**
 * Axios instance dùng chung cho toàn app.
 * - Tự gắn JWT vào header Authorization.
 * - Trả về response.data (truyền { rawResponse: true } trong config nếu cần headers,
 *   ví dụ X-Total-Count khi phân trang của JHipster).
 * - Lỗi của request GET để UI tự hiển thị; lỗi của POST/PUT/PATCH/DELETE hiện thông báo chung
 *   (tắt bằng { skipErrorNotification: true }).
 */
export const api = axios.create({
  baseURL: env.API_URL,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = storage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const ERROR_KEY_MESSAGES = {
  'error.phoneexists': 'Số điện thoại đã được sử dụng',
  'error.emailexists': 'Email đã được sử dụng',
  'error.otpinvalid': 'Mã OTP không đúng hoặc đã hết hạn',
  'error.emailnotverified': 'Email chưa được xác minh',
  'error.alreadyverified': 'Email đã được xác minh trước đó',
  'error.sellercannotwatchlist': 'Không thể thêm phiên đấu giá từ sản phẩm của bạn',
  'error.auctionended': 'Không thể thêm vì phiên đấu giá đã kết thúc',
  'error.auctionnotwatchable':
    'Chỉ có thể thêm phiên đấu giá sắp diễn ra hoặc đang diễn ra vào danh sách yêu thích',
};

export const getErrorMessage = (error) => {
  const status = error?.response?.status;
  const data = error?.response?.data;
  const key =
    data?.message ||
    data?.properties?.message ||
    (typeof data?.detail === 'string'
      ? Object.keys(ERROR_KEY_MESSAGES).find((k) => data.detail.includes(k))
      : null);
  if (key && ERROR_KEY_MESSAGES[key]) {
    return ERROR_KEY_MESSAGES[key];
  }
  if (status === 403 && !data?.detail && !data?.message) {
    return 'Tài khoản hiện tại không có quyền thực hiện thao tác này (cần quyền ROLE_BIDDER).';
  }
  return data?.detail || data?.title || data?.message || error?.message || 'Đã có lỗi xảy ra';
};

api.interceptors.response.use(
  (response) => (response.config.rawResponse ? response : response.data),
  (error) => {
    const status = error.response?.status;
    const method = (error.config?.method || 'get').toLowerCase();

    if (status === 401) {
      // Token hết hạn / không hợp lệ
      storage.clearToken();
    }

    if (method !== 'get' && !error.config?.skipErrorNotification) {
      useNotifications.getState().addNotification({
        type: 'error',
        title: 'Lỗi',
        message: getErrorMessage(error),
      });
    }

    return Promise.reject(error);
  },
);
