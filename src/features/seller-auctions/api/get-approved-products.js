import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getApprovedProducts = async () => {
  const res = await api.get('/seller/products', {
    params: { approvalStatus: 'APPROVED', size: 100 },
  });
  const data = unwrapResponse(res) || {};
  return Array.isArray(data.items) ? data.items : [];
};

export const getApprovedProductsQueryOptions = () =>
  queryOptions({
    queryKey: ['seller-approved-products'],
    queryFn: getApprovedProducts,
  });

export const useApprovedProducts = ({ queryConfig } = {}) =>
  useQuery({
    ...getApprovedProductsQueryOptions(),
    ...queryConfig,
  });
