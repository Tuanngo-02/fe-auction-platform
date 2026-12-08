import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

const BASE = '/admin/accounts/seller-verifications';
const KEY = 'seller-verifications';

export const useSellerVerificationQueue = (status, page, size) =>
  useQuery({
    queryKey: [KEY, 'queue', status, page, size],
    queryFn: async () => (await api.get(BASE, { params: { status, page, size } })).data,
  });

export const useSellerVerificationDetail = (id) =>
  useQuery({
    queryKey: [KEY, 'detail', id],
    queryFn: async ({ signal }) => (await api.get(`${BASE}/${id}`, { signal })).data,
    gcTime: 0,
    staleTime: 0,
  });

export const getVerificationImage = (id, revision, side, signal) =>
  api.get(`${BASE}/${id}/images/${side}`, { params: { revision }, responseType: 'blob', signal });

export const useDecideSellerVerification = (id, onSuccess) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => api.patch(`${BASE}/${id}`, payload, { skipErrorNotification: true }),
    onSuccess,
    onSettled: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  });
};
