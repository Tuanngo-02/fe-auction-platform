import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getSellerAuction = async (auctionId) => {
  const res = await api.get(`/seller/auctions/${auctionId}`);
  return unwrapResponse(res);
};

export const getSellerAuctionQueryOptions = (auctionId) =>
  queryOptions({
    queryKey: ['seller-auction', String(auctionId)],
    queryFn: () => getSellerAuction(auctionId),
    enabled: Boolean(auctionId),
  });

export const useSellerAuction = ({ auctionId, queryConfig } = {}) =>
  useQuery({
    ...getSellerAuctionQueryOptions(auctionId),
    ...queryConfig,
  });
