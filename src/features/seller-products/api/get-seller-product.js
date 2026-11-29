import { queryOptions, useQueries, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getSellerProduct = async (productId) => {
  const res = await api.get(`/seller/products/${productId}`);
  return unwrapResponse(res);
};

export const getSellerProductQueryOptions = (productId) =>
  queryOptions({
    queryKey: ['seller-product', String(productId)],
    queryFn: () => getSellerProduct(productId),
    enabled: Boolean(productId),
  });

export const useSellerProduct = ({ productId, queryConfig } = {}) =>
  useQuery({
    ...getSellerProductQueryOptions(productId),
    ...queryConfig,
  });

export const useSellerProductDetails = (productIds = []) =>
  useQueries({
    queries: productIds.map((productId) => ({
      ...getSellerProductQueryOptions(productId),
      retry: false,
    })),
  });
