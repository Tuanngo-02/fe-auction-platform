import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

const BASE = '/admin/accounts';
const KEY = 'admin-accounts';

const unwrap = (res) => (res && typeof res === 'object' && 'data' in res ? res.data : res);

const clean = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  );

export const useAdminAccounts = (params) =>
  useQuery({
    queryKey: [KEY, 'list', params],
    queryFn: async () => {
      const data = unwrap(await api.get(BASE, { params: clean(params) })) || {};
      return {
        items: Array.isArray(data.items) ? data.items : [],
        totalElements: Number(data.totalElements ?? 0),
      };
    },
    placeholderData: keepPreviousData,
  });

export const useAdminAccountsMeta = () =>
  useQuery({
    queryKey: [KEY, 'meta'],
    queryFn: async () => unwrap(await api.get(`${BASE}/meta`)) || {},
    staleTime: 5 * 60 * 1000,
  });

const useAccountMutation = (mutationFn, { successMessage, ...options } = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    ...options,
    onSuccess: (data, ...rest) => {
      queryClient.invalidateQueries({ queryKey: [KEY] });
      if (successMessage) {
        useNotifications
          .getState()
          .addNotification({ type: 'success', title: 'Thành công', message: successMessage });
      }
      options.onSuccess?.(data, ...rest);
    },
  });
};

/** Lỗi hiển thị ngay trong form nên tắt thông báo lỗi chung của api-client. */
export const useCreateAccount = (options) =>
  useAccountMutation(
    async (payload) => unwrap(await api.post(BASE, payload, { skipErrorNotification: true })),
    options,
  );

export const useResendActivation = (options) =>
  useAccountMutation(
    async ({ userId, sendEmail = true }) =>
      unwrap(await api.post(`${BASE}/${userId}/activation-link`, { sendEmail })),
    options,
  );

export const useUpdateAccountStatus = (options) =>
  useAccountMutation(
    async ({ userId, status }) => unwrap(await api.patch(`${BASE}/${userId}/status`, { status })),
    options,
  );
