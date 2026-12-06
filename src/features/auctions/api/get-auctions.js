import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

export const getAuctions = async ({
  keyword = '',
  status = '',
  categoryId,
  page = 0,
  size = 12,
} = {}) => {
  const params = { page, size };
  if (keyword?.trim()) params.keyword = keyword.trim();
  if (status) params.status = status;
  if (categoryId) params.categoryId = categoryId;

  const res = await api.get('/auctions', { params, rawResponse: true });
  const payload = res.data?.data ?? res.data;
  const items = Array.isArray(payload) ? payload : (payload?.content ?? payload?.items ?? []);
  const total = Number(
    res.headers['x-total-count'] ?? payload?.totalElements ?? payload?.total ?? items.length,
  );

  return {
    data: items,
    total,
    page,
    size,
  };
};

export const getAuctionsQueryOptions = ({
  keyword = '',
  status = '',
  categoryId,
  page = 0,
  size = 12,
} = {}) =>
  queryOptions({
    queryKey: ['auctions', { keyword, status, categoryId, page, size }],
    queryFn: () => getAuctions({ keyword, status, categoryId, page, size }),
  });

export const useAuctions = ({ keyword, status, categoryId, page, size, queryConfig } = {}) =>
  useQuery({
    ...getAuctionsQueryOptions({ keyword, status, categoryId, page, size }),
    placeholderData: keepPreviousData,
    ...queryConfig,
  });
