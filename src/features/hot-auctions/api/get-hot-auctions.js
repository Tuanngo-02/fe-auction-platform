import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

// api-client trả body { status, message, data }; lấy phần data.
const unwrap = (res) => (res && typeof res === 'object' && 'data' in res ? res.data : res);

/**
 * GET /api/auctions/hot?categoryId=&limit= (công khai).
 * Trả về thẻ phiên giống GET /api/auctions, kèm `rank` (1 = hot nhất) và `hotScore`.
 */
export const getHotAuctions = async ({ categoryId, limit } = {}) => {
  const params = {};
  if (categoryId) params.categoryId = categoryId;
  if (limit) params.limit = limit;
  const data = unwrap(await api.get('/auctions/hot', { params }));
  return Array.isArray(data) ? data : [];
};

export const getHotAuctionsQueryOptions = ({ categoryId, limit } = {}) =>
  queryOptions({
    queryKey: ['hot-auctions', { categoryId: categoryId || null, limit: limit || null }],
    queryFn: () => getHotAuctions({ categoryId, limit }),
    // BE làm mới danh sách mỗi 5 phút; tránh gọi lại liên tục.
    staleTime: 60 * 1000,
  });

export const useHotAuctions = ({ categoryId, limit, queryConfig } = {}) =>
  useQuery({ ...getHotAuctionsQueryOptions({ categoryId, limit }), ...queryConfig });
