import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getAuctionBids = async ({ auctionId, page = 0, size = 20 }) => {
  const res = await api.get(`/auctions/${auctionId}/bids`, {
    params: { page, size },
  });
  const data = unwrapResponse(res) || {};
  return {
    items: Array.isArray(data.items) ? data.items : [],
    totalElements: Number(data.totalElements ?? 0),
    page: Number(data.page ?? page),
    size: Number(data.size ?? size),
    summary: data.summary || {
      currentPrice: null,
      bidCount: 0,
      bidderCount: 0,
    },
  };
};

export const getAuctionBidsQueryOptions = ({ auctionId, page = 0, size = 20 }) =>
  queryOptions({
    queryKey: ['seller-auction-bids', String(auctionId), { page, size }],
    queryFn: () => getAuctionBids({ auctionId, page, size }),
    enabled: Boolean(auctionId),
  });

export const useAuctionBids = ({ auctionId, page = 0, size = 20, queryConfig } = {}) =>
  useQuery({
    ...getAuctionBidsQueryOptions({ auctionId, page, size }),
    placeholderData: keepPreviousData,
    ...queryConfig,
  });
