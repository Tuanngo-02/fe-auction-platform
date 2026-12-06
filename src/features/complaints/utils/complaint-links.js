import { paths } from '@/config/paths';

/** Bộ đường dẫn khiếu nại; mặc định là khu vực tài khoản (/app). Cổng Seller truyền bộ riêng. */
export const APP_COMPLAINT_LINKS = {
  list: () => paths.app.complaints.getHref(),
  create: (params) => paths.app.complaintNew.getHref(params),
  detail: (id) => paths.app.complaintDetail.getHref(id),
};
