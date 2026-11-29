import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

import { unwrapResponse } from './unwrap';

export const createSellerAuction = async ({
  productId,
  startingPrice,
  reservePrice,
  bidIncrement,
  startAt,
  endAt,
  submitForReview,
}) => {
  const payload = {
    productId: Number(productId),
    startingPrice: Number(startingPrice),
    reservePrice:
      reservePrice !== null && reservePrice !== undefined && reservePrice !== ''
        ? Number(reservePrice)
        : null,
    bidIncrement: Number(bidIncrement),
    startAt,
    endAt,
    submitForReview: Boolean(submitForReview),
  };

  const res = await api.post('/seller/auctions', payload);
  return unwrapResponse(res);
};

export const useCreateSellerAuction = ({ mutationConfig } = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: createSellerAuction,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['seller-auctions'] });
      queryClient.invalidateQueries({ queryKey: ['seller-approved-products'] });
      useNotifications.getState().addNotification({
        type: 'success',
        title: variables?.submitForReview ? 'Đã gửi duyệt phiên đấu giá' : 'Đã lưu phiên nháp',
        message: variables?.submitForReview
          ? 'Phiên đấu giá đã được gửi cho ban quản trị xét duyệt.'
          : 'Phiên đấu giá đã được lưu dưới dạng bản nháp.',
      });
      onSuccess?.(data, variables, context);
    },
    ...restConfig,
  });
};
