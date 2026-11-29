import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getSellerOrders = async ({
  orderStatus,
  paymentStatus,
  keyword,
  page = 0,
  size = 10,
} = {}) => {
  const params = { page, size };
  if (orderStatus) {
    params.orderStatus = orderStatus;
  }
  if (paymentStatus) {
    params.paymentStatus = paymentStatus;
  }
  if (keyword && keyword.trim()) {
    params.keyword = keyword.trim();
  }

  const res = await api.get('/seller/orders', { params });
  const data = unwrapResponse(res) || {};
  return {
    items: Array.isArray(data.items) ? data.items : [],
    totalElements: Number(data.totalElements ?? 0),
    page: Number(data.page ?? page),
    size: Number(data.size ?? size),
  };
};

export const getSellerOrdersQueryOptions = (filters = {}) =>
  queryOptions({
    queryKey: ['seller-orders', filters],
    queryFn: () => getSellerOrders(filters),
  });

export const useSellerOrders = ({ filters = {}, queryConfig } = {}) =>
  useQuery({
    ...getSellerOrdersQueryOptions(filters),
    placeholderData: keepPreviousData,
    ...queryConfig,
  });
