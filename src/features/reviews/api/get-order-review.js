import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getOrderReview = async (orderId) => {
  const res = await api.get(`/orders/${orderId}/reviews/me`);
  return unwrapResponse(res) || null;
};

export const getOrderReviewQueryOptions = (orderId) =>
  queryOptions({
    queryKey: ['reviews', 'order', String(orderId)],
    queryFn: () => getOrderReview(orderId),
    enabled: Boolean(orderId),
  });

export const useOrderReview = ({ orderId, queryConfig } = {}) =>
  useQuery({
    ...getOrderReviewQueryOptions(orderId),
    ...queryConfig,
  });
