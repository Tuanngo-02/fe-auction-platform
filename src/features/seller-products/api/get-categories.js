import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getCategories = async () => {
  const res = await api.get('/categories');
  const data = unwrapResponse(res);
  return Array.isArray(data) ? data : [];
};

export const getCategoriesQueryOptions = () =>
  queryOptions({
    queryKey: ['categories'],
    queryFn: getCategories,
    staleTime: 5 * 60 * 1000,
  });

export const useCategories = ({ queryConfig } = {}) =>
  useQuery({
    ...getCategoriesQueryOptions(),
    ...queryConfig,
  });
