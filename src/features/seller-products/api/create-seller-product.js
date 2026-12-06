import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

import { unwrapResponse } from './unwrap';

/**
 * payload: { productName, brand, manufactureYear, origin, description, categoryId, condition,
 *            imageUrls, saveAsDraft, autoAuction } (xem toProductPayload trong product-schemas).
 */
export const createSellerProduct = async (payload) => {
  const res = await api.post('/seller/products', {
    ...payload,
    categoryId: Number(payload.categoryId),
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
      const isDraft = data?.approvalStatus === 'DRAFT';
      useNotifications.getState().addNotification({
        type: 'success',
        title: isDraft ? 'Đã lưu nháp' : 'Đăng tải thành công',
        message: isDraft
          ? 'Sản phẩm đã được lưu nháp, bạn có thể gửi thẩm định sau.'
          : 'Sản phẩm đã được gửi để kiểm duyệt.',
      });
      onSuccess?.(data, variables, context);
    },
    ...restConfig,
  });
};
