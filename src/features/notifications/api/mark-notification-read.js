import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const markNotificationRead = async (notificationId) => {
  const res = await api.patch(`/me/notifications/${notificationId}/read`);
  return unwrapResponse(res);
};

export const useMarkNotificationRead = ({ mutationConfig } = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
