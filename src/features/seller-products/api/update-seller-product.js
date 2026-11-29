import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

import { unwrapResponse } from './unwrap';

/** payload: { productId, ...toProductPayload(values), imageUrls (ảnh MỚI), saveAsDraft } */
export const updateSellerProduct = async ({ productId, imageUrls = [], ...payload }) => {
  const res = await api.put(`/seller/products/${productId}`, {
    ...payload,
    categoryId: Number(payload.categoryId),
    imageUrls,
  });
  return unwrapResponse(res);
};

export const useUpdateSellerProduct = ({ mutationConfig } = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: updateSellerProduct,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['seller-products'] });
      queryClient.invalidateQueries({ queryKey: ['seller-product', String(variables.productId)] });
      useNotifications.getState().addNotification({
        type: 'success',
        title: 'Cập nhật thành công',
        message: 'Thông tin sản phẩm đã được lưu.',
      });
      onSuccess?.(data, variables, context);
    },
    ...restConfig,
  });
};
