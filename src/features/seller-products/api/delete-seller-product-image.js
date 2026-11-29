import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

import { unwrapResponse } from './unwrap';

export const deleteSellerProductImage = async ({ productId, imageId }) => {
  const res = await api.delete(`/seller/products/${productId}/images/${imageId}`);
  return unwrapResponse(res);
};

export const useDeleteSellerProductImage = ({ mutationConfig } = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: deleteSellerProductImage,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['seller-product', String(variables.productId)] });
      queryClient.invalidateQueries({ queryKey: ['seller-products'] });
      useNotifications.getState().addNotification({
        type: 'success',
        title: 'Đã xóa ảnh',
        message: 'Hình ảnh sản phẩm đã được xóa.',
      });
      onSuccess?.(data, variables, context);
    },
    ...restConfig,
  });
};
