import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

const BASE = '/admin/auction';
const KEY = 'admin-auction';

const unwrap = (res) => (res && typeof res === 'object' && 'data' in res ? res.data : res);

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  );

const getList = async (path, params) => {
  const data = unwrap(await api.get(`${BASE}${path}`, { params: cleanParams(params) })) || {};
  return {
    items: Array.isArray(data.items) ? data.items : [],
    totalElements: Number(data.totalElements ?? 0),
    page: Number(data.page ?? params?.page ?? 0),
    size: Number(data.size ?? params?.size ?? 10),
  };
};

const getOne = async (path, params) =>
  unwrap(await api.get(`${BASE}${path}`, { params: cleanParams(params) }));

const useList = (name, path, params, config = {}) =>
  useQuery({
    queryKey: [KEY, name, params],
    queryFn: () => getList(path, params),
    placeholderData: keepPreviousData,
    ...config,
  });

const useOne = (name, path, params, config = {}) =>
  useQuery({ queryKey: [KEY, name, path, params], queryFn: () => getOne(path, params), ...config });

// ---------- Queries
/** Danh mục sản phẩm (dùng cho bộ lọc kiểm duyệt). */
export const useAdminCategories = () =>
  useQuery({
    queryKey: [KEY, 'categories'],
    queryFn: async () => {
      const data = unwrap(await api.get('/categories'));
      return Array.isArray(data) ? data : [];
    },
    staleTime: 5 * 60 * 1000,
  });

export const useAdminAuctionOverview = (config) => useOne('overview', '/overview', {}, config);

export const useModerationProducts = (params) => useList('products', '/products', params);

export const useModerationProduct = (productId) =>
  useOne('product', `/products/${productId}`, {}, { enabled: Boolean(productId) });

export const useAdminAuctions = (params) => useList('auctions', '/auctions', params);

export const useAdminAuction = (auctionId, config = {}) =>
  useOne('auction', `/auctions/${auctionId}`, {}, { enabled: Boolean(auctionId), ...config });

export const useAdminAuctionResult = (auctionId) =>
  useOne('auction-result', `/auctions/${auctionId}/result`, {}, { enabled: Boolean(auctionId) });

export const useAdminAuctionBids = (auctionId, params = {}, config = {}) =>
  useQuery({
    queryKey: [KEY, 'bids', auctionId, params],
    queryFn: async () => unwrap(await api.get(`/auctions/${auctionId}/bids`, { params })),
    enabled: Boolean(auctionId),
    ...config,
  });

export const useFraudAlerts = (params) => useList('fraud-alerts', '/fraud-alerts', params);

export const useFraudAlert = (alertId) =>
  useOne('fraud-alert', `/fraud-alerts/${alertId}`, {}, { enabled: Boolean(alertId) });

export const useViolationReports = (params) => useList('reports', '/reports', params);

export const useViolationReport = (reportId) =>
  useOne('report', `/reports/${reportId}`, {}, { enabled: Boolean(reportId) });

export const useModerationHistory = (params) =>
  useList('moderation-history', '/moderation-history', params);

export const useAuctionStatistics = (params) =>
  useOne('statistics', '/statistics', params, {
    enabled: Boolean(params?.fromDate && params?.toDate),
  });

// ---------- Mutations
const useAdminMutation = (mutationFn, successMessage) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEY] });
      useNotifications
        .getState()
        .addNotification({ type: 'success', title: 'Thành công', message: successMessage });
    },
  });
};

export const useModerateProduct = () =>
  useAdminMutation(
    ({ productId, decision, reason }) =>
      api.patch(`${BASE}/products/${productId}/moderation`, { decision, reason }),
    'Đã cập nhật kết quả kiểm duyệt sản phẩm',
  );

export const useModerateAuction = () =>
  useAdminMutation(
    ({ auctionId, decision, reason }) =>
      api.patch(`${BASE}/auctions/${auctionId}/moderation`, { decision, reason }),
    'Đã cập nhật kết quả xét duyệt phiên',
  );

export const usePauseAuction = () =>
  useAdminMutation(
    ({ auctionId, reason }) => api.patch(`${BASE}/auctions/${auctionId}/pause`, { reason }),
    'Đã tạm dừng phiên đấu giá',
  );

export const useCancelAuction = () =>
  useAdminMutation(
    ({ auctionId, reason }) => api.patch(`${BASE}/auctions/${auctionId}/cancel`, { reason }),
    'Đã hủy phiên đấu giá',
  );

export const useResumeAuction = () =>
  useAdminMutation(
    ({ auctionId, reason, newEndAt }) =>
      api.patch(`${BASE}/auctions/${auctionId}/resume`, { reason, newEndAt }),
    'Đã tiếp tục phiên đấu giá',
  );

export const useSupplementRequest = () =>
  useAdminMutation(
    ({ targetType, targetId, content }) =>
      api.post(`${BASE}/supplement-requests`, { targetType, targetId, content }),
    'Đã gửi yêu cầu bổ sung hồ sơ cho người bán',
  );

// ---------- Danh mục sản phẩm
/** Danh mục kèm số sản phẩm, cho trang quản lý danh mục. */
export const useManagedCategories = () =>
  useQuery({
    queryKey: [KEY, 'managed-categories'],
    queryFn: async () => {
      const data = unwrap(await api.get(`${BASE}/categories`));
      return Array.isArray(data) ? data : [];
    },
  });

const useCategoryMutation = (mutationFn, successMessage) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEY] });
      // Form tạo sản phẩm và bộ chọn sở thích dùng chung key ['categories'].
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      useNotifications
        .getState()
        .addNotification({ type: 'success', title: 'Thành công', message: successMessage });
    },
  });
};

export const useCreateCategory = () =>
  useCategoryMutation(
    ({ categoryName }) =>
      api.post(`${BASE}/categories`, { categoryName }, { skipErrorNotification: true }),
    'Đã thêm danh mục',
  );

export const useUpdateCategory = () =>
  useCategoryMutation(
    ({ categoryId, categoryName }) =>
      api.put(
        `${BASE}/categories/${categoryId}`,
        { categoryName },
        { skipErrorNotification: true },
      ),
    'Đã đổi tên danh mục',
  );

export const useDeleteCategory = () =>
  useCategoryMutation(
    ({ categoryId }) => api.delete(`${BASE}/categories/${categoryId}`),
    'Đã xóa danh mục',
  );
