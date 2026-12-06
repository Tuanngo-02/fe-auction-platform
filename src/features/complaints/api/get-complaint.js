import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getComplaint = async (complaintId) => {
  const res = await api.get(`/complaints/${complaintId}`);
  return unwrapResponse(res) || null;
};

export const getComplaintQueryOptions = (complaintId) =>
  queryOptions({
    queryKey: ['complaints', 'detail', String(complaintId)],
    queryFn: () => getComplaint(complaintId),
    enabled: Boolean(complaintId),
  });

export const useComplaintDetail = ({ complaintId, queryConfig } = {}) =>
  useQuery({
    ...getComplaintQueryOptions(complaintId),
    ...queryConfig,
  });
