import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

// api-client trả body { statusCode, message, data }; lấy phần data.
const unwrap = (res) => (res && typeof res === 'object' && 'data' in res ? res.data : res);

const EMPTY = { available: false, interestedUsers: 0, items: [] };

/**
 * GET /api/auctions/{auctionId}/also-interested?limit= (công khai).
 * Trả { available, interestedUsers, items }; `available = false` thì không hiện mục.
 */
export const getAlsoInterested = async ({ auctionId, limit } = {}) => {
  const params = {};
  if (limit) params.limit = limit;
  const data = unwrap(await api.get(`/auctions/${auctionId}/also-interested`, { params }));
  if (!data || typeof data !== 'object') return EMPTY;
  return {
    available: Boolean(data.available),
    interestedUsers: Number(data.interestedUsers) || 0,
    items: Array.isArray(data.items) ? data.items : [],
  };
};

export const getAlsoInterestedQueryOptions = ({ auctionId, limit } = {}) =>
  queryOptions({
    queryKey: ['also-interested', String(auctionId), { limit: limit || null }],
    queryFn: () => getAlsoInterested({ auctionId, limit }),
    staleTime: 60 * 1000,
  });

export const useAlsoInterested = ({ auctionId, limit, queryConfig } = {}) =>
  useQuery({
    ...getAlsoInterestedQueryOptions({ auctionId, limit }),
    enabled: Boolean(auctionId),
    ...queryConfig,
  });
