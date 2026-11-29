import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

import { unwrapResponse } from './unwrap';

export const createOrderReview = async ({ orderId, data }) => {
  const res = await api.post(`/orders/${orderId}/reviews`, data);
  return unwrapResponse(res);
};

export const useCreateOrderReview = ({ orderId, mutationConfig } = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: (data) => createOrderReview({ orderId, data }),
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ['reviews', 'order', String(orderId)] });
      useNotifications.getState().addNotification({
        type: 'success',
        title: 'Đã gửi đánh giá',
        message: 'Cảm ơn bạn đã chia sẻ đánh giá về giao dịch này.',
      });
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
