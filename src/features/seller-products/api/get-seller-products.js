import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getSellerProducts = async ({
  keyword,
  categoryId,
  approvalStatus,
  page = 0,
  size = 10,
} = {}) => {
  const params = { page, size };
  if (keyword && keyword.trim()) {
    params.keyword = keyword.trim();
  }
  if (categoryId !== undefined && categoryId !== null && categoryId !== '') {
    params.categoryId = categoryId;
  }
  if (approvalStatus) {
    params.approvalStatus = approvalStatus;
  }

  const res = await api.get('/seller/products', { params });
  const data = unwrapResponse(res) || {};
  return {
    items: Array.isArray(data.items) ? data.items : [],
    totalElements: Number(data.totalElements ?? 0),
    page: Number(data.page ?? page),
    size: Number(data.size ?? size),
  };
};

export const getSellerProductsQueryOptions = (filters = {}) =>
  queryOptions({
    queryKey: ['seller-products', filters],
    queryFn: () => getSellerProducts(filters),
  });

export const useSellerProducts = ({ filters = {}, queryConfig } = {}) =>
  useQuery({
    ...getSellerProductsQueryOptions(filters),
    placeholderData: keepPreviousData,
    ...queryConfig,
  });
