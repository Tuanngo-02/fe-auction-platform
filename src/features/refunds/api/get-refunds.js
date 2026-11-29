import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getRefunds = async ({ page = 0, size = 10 } = {}) => {
  const res = await api.get('/me/refunds', { params: { page, size } });
  const data = unwrapResponse(res) || {};
  return {
    items: Array.isArray(data.items) ? data.items : [],
    totalElements: Number(data.totalElements ?? 0),
    page: Number(data.page ?? page),
    size: Number(data.size ?? size),
  };
};

export const getRefundsQueryOptions = (params = {}) =>
  queryOptions({
    queryKey: ['refunds', 'list', params],
    queryFn: () => getRefunds(params),
  });

export const useRefundsList = ({ params = {}, queryConfig } = {}) =>
  useQuery({
    ...getRefundsQueryOptions(params),
    placeholderData: keepPreviousData,
    ...queryConfig,
  });
