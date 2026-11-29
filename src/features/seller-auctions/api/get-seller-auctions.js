import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getSellerAuctions = async ({ status, keyword, page = 0, size = 10 } = {}) => {
  const params = { page, size };
  if (status) {
    params.status = status;
  }
  if (keyword && keyword.trim()) {
    params.keyword = keyword.trim();
  }

  const res = await api.get('/seller/auctions', { params });
  const data = unwrapResponse(res) || {};
  return {
    items: Array.isArray(data.items) ? data.items : [],
    totalElements: Number(data.totalElements ?? 0),
    page: Number(data.page ?? page),
    size: Number(data.size ?? size),
  };
};

export const getSellerAuctionsQueryOptions = (filters = {}) =>
  queryOptions({
    queryKey: ['seller-auctions', filters],
    queryFn: () => getSellerAuctions(filters),
  });

export const useSellerAuctions = ({ filters = {}, queryConfig } = {}) =>
  useQuery({
    ...getSellerAuctionsQueryOptions(filters),
    placeholderData: keepPreviousData,
    ...queryConfig,
  });
