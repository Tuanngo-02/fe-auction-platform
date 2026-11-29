import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getComplaints = async ({ status, page = 0, size = 10 } = {}) => {
  const params = { page, size };
  if (status) {
    params.status = status;
  }
  const res = await api.get('/me/complaints', { params });
  const data = unwrapResponse(res) || {};
  return {
    items: Array.isArray(data.items) ? data.items : [],
    totalElements: Number(data.totalElements ?? 0),
    page: Number(data.page ?? page),
    size: Number(data.size ?? size),
  };
};

export const getComplaintsQueryOptions = (filters = {}) =>
  queryOptions({
    queryKey: ['complaints', 'list', filters],
    queryFn: () => getComplaints(filters),
  });

export const useComplaintsList = ({ filters = {}, queryConfig } = {}) =>
  useQuery({
    ...getComplaintsQueryOptions(filters),
    placeholderData: keepPreviousData,
    ...queryConfig,
  });
