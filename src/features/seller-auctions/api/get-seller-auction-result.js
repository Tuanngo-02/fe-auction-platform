import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getSellerAuctionResult = async (auctionId) => {
  const res = await api.get(`/seller/auctions/${auctionId}/result`);
  return unwrapResponse(res);
};

export const getSellerAuctionResultQueryOptions = (auctionId) =>
  queryOptions({
    queryKey: ['seller-auction-result', String(auctionId)],
    queryFn: () => getSellerAuctionResult(auctionId),
    enabled: Boolean(auctionId),
  });

export const useSellerAuctionResult = ({ auctionId, queryConfig } = {}) =>
  useQuery({
    ...getSellerAuctionResultQueryOptions(auctionId),
    ...queryConfig,
  });
