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
  'error.otplocked': 'Mã OTP đã bị khóa do nhập sai quá nhiều lần, vui lòng yêu cầu mã mới',
  'error.otptoomanyrequests': 'Bạn đã yêu cầu quá nhiều mã OTP, vui lòng thử lại sau 15 phút',
  'error.emailnotverified': 'Email chưa được xác minh',
  'error.captcharequired': 'Vui lòng hoàn tất bước xác minh chống robot',
  'error.captchainvalid': 'Xác minh chống robot không hợp lệ, vui lòng thử lại',
  'error.captchaunavailable': 'Chưa kiểm tra được bước xác minh, vui lòng thử lại sau',
  'error.alreadyverified': 'Email đã được xác minh trước đó',
  'error.sellercannotbid': 'Không thể tham gia phiên đấu giá từ sản phẩm của bạn',
  'error.auctionnotopen': 'Phiên đấu giá không ở trạng thái cho phép đăng ký hoặc đặt cọc',
  'error.auctionended': 'Phiên đấu giá đã kết thúc',
  'error.alreadyregistered': 'Bạn đã đăng ký tham gia phiên đấu giá này',
  'error.notregistered': 'Bạn chưa đăng ký tham gia phiên này',
  'error.alreadycancelled': 'Đăng ký đã được hủy trước đó',
  'error.cannotcancel': 'Không thể hủy đăng ký khi phiên đã kết thúc hoặc bị hủy',
  'error.depositlocked':
    'Bạn đã đặt cọc nên không thể tự hủy tham gia, vui lòng gửi khiếu nại để được hỗ trợ',
  'error.termsnotaccepted': 'Bạn cần đồng ý với điều khoản và quy chế đấu giá để tiếp tục',
  'error.alreadybid': 'Không thể hủy đăng ký sau khi đã đặt giá',
  'error.registrationcancelled': 'Đăng ký tham gia đã bị hủy',
  'error.alreadydeposited': 'Bạn đã đặt cọc cho phiên đấu giá này',
  'error.walletnotfound': 'Ví người dùng chưa được khởi tạo',
  'error.insufficientbalance': 'Số dư ví khả dụng không đủ để thực hiện giao dịch',
  'error.auctionnotfound': 'Phiên đấu giá không tồn tại',
  'error.unauthorized': 'Bạn chưa đăng nhập',
  'error.usernotfound': 'Tài khoản không tồn tại',
  'error.sellercannotwatchlist': 'Không thể thêm phiên đấu giá từ sản phẩm của bạn',
  'error.auctionnotwatchable':
    'Chỉ có thể thêm phiên đấu giá sắp diễn ra hoặc đang diễn ra vào danh sách yêu thích',
  'error.sellercannotreport': 'Không thể báo cáo phiên đấu giá từ sản phẩm của bạn',
  'error.alreadyreported': 'Bạn đã gửi báo cáo cho phiên đấu giá này rồi',
  'error.alreadycompleted': 'Đơn hàng đã được thanh toán trước đó',
  'error.gatewaydisabled':
    'Cổng thanh toán này chưa được kích hoạt, vui lòng chọn phương thức khác',
  'error.invalidamount': 'Số tiền thanh toán không khớp với số tiền cần trả',
  'error.invalidpaymentmethod': 'Phương thức thanh toán không hợp lệ',
  'error.aigeneratedimage': 'Ảnh có dấu hiệu do AI tạo và chưa được lưu lên máy chủ',
  'error.aicheckunavailable': 'Không thể kết nối dịch vụ kiểm tra AI lúc này, vui lòng thử lại sau',
  'error.fileempty': 'Tệp tải lên không được để trống',
  'error.filetoolarge': 'Kích thước tệp vượt quá giới hạn tối đa 10MB',
  'error.invalidfiletype': 'Định dạng tệp không được hỗ trợ, vui lòng dùng JPG, PNG, WEBP hoặc GIF',
  'error.invalidcontenttype':
    'Định dạng tệp không được hỗ trợ, vui lòng dùng JPG, PNG, WEBP hoặc GIF',
  'error.invalidfilecontent':
    'Nội dung tệp không phải ảnh được hỗ trợ (có thể là AVIF hoặc HEIC bị đổi đuôi), vui lòng dùng JPG, PNG, WEBP hoặc GIF',
  'error.filetypecontentmismatch': 'Đuôi tệp không khớp với nội dung thật của tệp',
  'error.contenttypemismatch': 'Loại tệp không khớp với nội dung thật của tệp',
  'error.productimagerequired': 'Ảnh sản phẩm phải là tệp ảnh JPG, PNG, WEBP hoặc GIF',
  'error.invalidimagecontent': 'Tệp ảnh bị lỗi hoặc không mở được, vui lòng chọn ảnh khác',
  'error.productalreadysold': 'Sản phẩm đã có đơn hàng nên không thể tạo phiên đấu giá mới',
  'error.activeauctionexists': 'Sản phẩm đã có một phiên đấu giá chưa kết thúc',
  'error.categorynameexists': 'Tên danh mục đã tồn tại',
  'error.categorynamerequired': 'Tên danh mục không được để trống',
  'error.invalidcategoryname': 'Tên danh mục phải từ 2 đến 150 ký tự',
  'error.categoryinuse':
    'Không thể xóa danh mục đang có sản phẩm. Hãy chuyển sản phẩm sang danh mục khác trước.',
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
