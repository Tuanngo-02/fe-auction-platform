import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

import { unwrapResponse } from './unwrap';

export const submitSellerAuction = async (auctionId) => {
  const res = await api.post(`/seller/auctions/${auctionId}/submit`);
  return unwrapResponse(res);
};

export const useSubmitSellerAuction = ({ mutationConfig } = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: submitSellerAuction,
    onSuccess: (data, auctionId, context) => {
      queryClient.invalidateQueries({ queryKey: ['seller-auctions'] });
      queryClient.invalidateQueries({ queryKey: ['seller-auction', String(auctionId)] });
      useNotifications.getState().addNotification({
        type: 'success',
        title: 'Đã gửi duyệt phiên đấu giá',
        message: 'Phiên đấu giá đã được chuyển sang trạng thái chờ xét duyệt.',
      });
      onSuccess?.(data, auctionId, context);
    },
    ...restConfig,
  });
};
