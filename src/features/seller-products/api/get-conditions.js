import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getConditions = async () => {
  const res = await api.get('/categories/conditions');
  const data = unwrapResponse(res);
  return Array.isArray(data) ? data : [];
};

export const getConditionsQueryOptions = () =>
  queryOptions({
    queryKey: ['categories', 'conditions'],
    queryFn: getConditions,
    staleTime: 5 * 60 * 1000,
  });

export const useConditions = ({ queryConfig } = {}) =>
  useQuery({
    ...getConditionsQueryOptions(),
    ...queryConfig,
  });
