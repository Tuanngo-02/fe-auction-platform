import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

import { unwrapResponse } from './unwrap';

export const deleteSellerProduct = async (productId) => {
  const res = await api.delete(`/seller/products/${productId}`);
  return unwrapResponse(res);
};

export const useDeleteSellerProduct = ({ mutationConfig } = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: deleteSellerProduct,
    onSuccess: (data, productId, context) => {
      queryClient.invalidateQueries({ queryKey: ['seller-products'] });
      queryClient.removeQueries({ queryKey: ['seller-product', String(productId)] });
      useNotifications.getState().addNotification({
        type: 'success',
        title: 'Đã xóa sản phẩm',
        message: 'Sản phẩm đã được xóa khỏi danh mục của bạn.',
      });
      onSuccess?.(data, productId, context);
    },
    ...restConfig,
  });
};
