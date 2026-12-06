import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

// api-client trả body { status, message, data }; lấy phần data.
const unwrap = (res) => (res && typeof res === 'object' && 'data' in res ? res.data : res);

/**
 * GET /api/auctions/{auctionId}/similar?limit= (công khai).
 * Trả về thẻ phiên giống GET /api/auctions, kèm `score` và `similarityMode`
 * (CONTENT = theo nội dung sản phẩm, FALLBACK = phiên hot cùng danh mục khi AI tắt).
 */
export const getSimilarAuctions = async ({ auctionId, limit } = {}) => {
  const params = {};
  if (limit) params.limit = limit;
  const data = unwrap(await api.get(`/auctions/${auctionId}/similar`, { params }));
  return Array.isArray(data) ? data : [];
};

export const getSimilarAuctionsQueryOptions = ({ auctionId, limit } = {}) =>
  queryOptions({
    queryKey: ['similar-auctions', String(auctionId), { limit: limit || null }],
    queryFn: () => getSimilarAuctions({ auctionId, limit }),
    staleTime: 60 * 1000,
  });

export const useSimilarAuctions = ({ auctionId, limit, queryConfig } = {}) =>
  useQuery({
    ...getSimilarAuctionsQueryOptions({ auctionId, limit }),
    enabled: Boolean(auctionId),
    ...queryConfig,
  });
