import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

import { unwrapResponse } from './unwrap';

export const resubmitSellerProduct = async ({ productId, note }) => {
  const res = await api.post(`/seller/products/${productId}/resubmit`, { note });
  return unwrapResponse(res);
};

export const useResubmitSellerProduct = ({ mutationConfig } = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: resubmitSellerProduct,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['seller-product', String(variables.productId)] });
      queryClient.invalidateQueries({ queryKey: ['seller-products'] });
      useNotifications.getState().addNotification({
        type: 'success',
        title: 'Đã gửi lại kiểm duyệt',
        message: 'Hồ sơ sản phẩm đã được chuyển lại cho ban kiểm duyệt.',
      });
      onSuccess?.(data, variables, context);
    },
    ...restConfig,
  });
};
