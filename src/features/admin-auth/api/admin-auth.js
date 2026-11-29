import { useMutation, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

const unwrap = (res) => (res && typeof res === 'object' && 'data' in res ? res.data : res);

export const verifyActivationToken = async (token) =>
  unwrap(await api.get('/admin/auth/activation', { params: { token } }));

export const useActivationToken = (token) =>
  useQuery({
    queryKey: ['admin-activation', token],
    queryFn: () => verifyActivationToken(token),
    enabled: Boolean(token),
    retry: false,
  });

export const activateAdminAccount = async (payload) =>
  unwrap(await api.post('/admin/auth/activate', payload, { skipErrorNotification: true }));

export const useActivateAdminAccount = ({ onSuccess } = {}) =>
  useMutation({ mutationFn: activateAdminAccount, onSuccess });

export const getMyPermissions = async () => unwrap(await api.get('/me/permissions'));

export const useMyPermissions = ({ enabled = true } = {}) =>
  useQuery({ queryKey: ['me-permissions'], queryFn: getMyPermissions, enabled });
