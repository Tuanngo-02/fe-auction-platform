import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

import { unwrapResponse } from './unwrap';

export const createComplaint = async (payload) => {
  const res = await api.post('/complaints', payload);
  return unwrapResponse(res);
};

export const useCreateComplaint = ({ mutationConfig } = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: createComplaint,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      useNotifications.getState().addNotification({
        type: 'success',
        title: 'Đã gửi khiếu nại',
        message: 'Khiếu nại của bạn đã được tiếp nhận. Bộ phận hỗ trợ sẽ phản hồi sớm nhất.',
      });
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
