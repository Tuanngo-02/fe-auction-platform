import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

// api-client trả body { statusCode, message, data }; lấy phần data.
const unwrap = (res) => (res && typeof res === 'object' && 'data' in res ? res.data : res);

/**
 * GET /api/categories/{categoryId}/related (công khai).
 * Trả { categoryId, categoryName, related: [{ categoryId, categoryName, score, coUsers }] }.
 */
export const getRelatedCategories = async ({ categoryId }) => {
  const data = unwrap(await api.get(`/categories/${categoryId}/related`));
  return {
    categoryId: data?.categoryId ?? categoryId,
    categoryName: data?.categoryName || '',
    related: Array.isArray(data?.related) ? data.related : [],
  };
};

export const getRelatedCategoriesQueryOptions = ({ categoryId }) =>
  queryOptions({
    queryKey: ['related-categories', String(categoryId)],
    queryFn: () => getRelatedCategories({ categoryId }),
    staleTime: 10 * 60 * 1000,
  });

export const useRelatedCategories = ({ categoryId, queryConfig } = {}) =>
  useQuery({
    ...getRelatedCategoriesQueryOptions({ categoryId }),
    enabled: Boolean(categoryId),
    ...queryConfig,
  });
