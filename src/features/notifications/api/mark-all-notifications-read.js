import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

import { unwrapResponse } from './unwrap';

export const markAllNotificationsRead = async () => {
  const res = await api.patch('/me/notifications/read-all');
  const data = unwrapResponse(res) || {};
  return {
    updatedCount: Number(data.updatedCount ?? 0),
  };
};

export const useMarkAllNotificationsRead = ({ mutationConfig } = {}) => {
  const queryClient = useQueryClient();
  const addNotification = useNotifications((s) => s.addNotification);
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: (data, ...rest) => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      addNotification({
        type: 'success',
        title: 'Đã đánh dấu đã đọc',
        message:
          data.updatedCount > 0
            ? `Đã đánh dấu ${data.updatedCount} thông báo là đã đọc.`
            : 'Tất cả thông báo đã ở trạng thái đã đọc.',
      });
      onSuccess?.(data, ...rest);
    },
    ...restConfig,
  });
};
