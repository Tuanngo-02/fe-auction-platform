import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getSellerOrder = async (orderId) => {
  const res = await api.get(`/seller/orders/${orderId}`);
  return unwrapResponse(res);
};

export const getSellerOrderQueryOptions = (orderId) =>
  queryOptions({
    queryKey: ['seller-orders', 'detail', String(orderId)],
    queryFn: () => getSellerOrder(orderId),
    enabled: Boolean(orderId),
  });

export const useSellerOrder = ({ orderId, queryConfig } = {}) =>
  useQuery({
    ...getSellerOrderQueryOptions(orderId),
    ...queryConfig,
  });
