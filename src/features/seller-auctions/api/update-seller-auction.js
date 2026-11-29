import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

import { unwrapResponse } from './unwrap';

export const updateSellerAuction = async ({
  auctionId,
  startingPrice,
  reservePrice,
  bidIncrement,
  startAt,
  endAt,
}) => {
  const payload = {
    startingPrice: Number(startingPrice),
    reservePrice:
      reservePrice !== null && reservePrice !== undefined && reservePrice !== ''
        ? Number(reservePrice)
        : null,
    bidIncrement: Number(bidIncrement),
    startAt,
    endAt,
  };

  const res = await api.put(`/seller/auctions/${auctionId}`, payload);
  return unwrapResponse(res);
};

export const useUpdateSellerAuction = ({ mutationConfig } = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: updateSellerAuction,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['seller-auctions'] });
      if (variables?.auctionId) {
        queryClient.invalidateQueries({
          queryKey: ['seller-auction', String(variables.auctionId)],
        });
      }
      useNotifications.getState().addNotification({
        type: 'success',
        title: 'Cập nhật thành công',
        message: 'Thông tin phiên đấu giá đã được lưu.',
      });
      onSuccess?.(data, variables, context);
    },
    ...restConfig,
  });
};
