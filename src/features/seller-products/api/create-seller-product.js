import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

import { unwrapResponse } from './unwrap';

export const createSellerProduct = async ({
  productInformation,
  categoryId,
  condition,
  imageUrls,
}) => {
  const res = await api.post('/seller/products', {
    productInformation,
    categoryId: Number(categoryId),
    condition,
    imageUrls,
  });
  return unwrapResponse(res);
};

export const useCreateSellerProduct = ({ mutationConfig } = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: createSellerProduct,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['seller-products'] });
      useNotifications.getState().addNotification({
        type: 'success',
        title: 'Đăng tải thành công',
        message: 'Sản phẩm đã được gửi để kiểm duyệt.',
      });
      onSuccess?.(data, variables, context);
    },
    ...restConfig,
  });
};
