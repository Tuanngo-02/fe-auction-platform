import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

// api-client trả body { statusCode, message, data }; lấy phần data.
const unwrap = (res) => (res && typeof res === 'object' && 'data' in res ? res.data : res);

/**
 * GET /api/recommendations/for-you?limit= (cần đăng nhập).
 * Trả về { source: HISTORY | INTERESTS | POPULAR, items: [thẻ phiên + score] }.
 */
export const getForYou = async ({ limit } = {}) => {
  const params = {};
  if (limit) params.limit = limit;
  const data = unwrap(await api.get('/recommendations/for-you', { params }));
  return {
    source: data?.source || 'POPULAR',
    items: Array.isArray(data?.items) ? data.items : [],
  };
};

export const getForYouQueryOptions = ({ limit } = {}) =>
  queryOptions({
    queryKey: ['for-you', { limit: limit || null }],
    queryFn: () => getForYou({ limit }),
    staleTime: 60 * 1000,
  });

export const useForYou = ({ limit, enabled = true, queryConfig } = {}) =>
  useQuery({ ...getForYouQueryOptions({ limit }), enabled, ...queryConfig });
