import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getRefund = async (refundId) => {
  const res = await api.get(`/me/refunds/${refundId}`);
  return unwrapResponse(res) || null;
};

export const getRefundQueryOptions = (refundId) =>
  queryOptions({
    queryKey: ['refunds', 'detail', String(refundId)],
    queryFn: () => getRefund(refundId),
    enabled: Boolean(refundId),
  });

export const useRefundDetail = ({ refundId, queryConfig } = {}) =>
  useQuery({
    ...getRefundQueryOptions(refundId),
    ...queryConfig,
  });
