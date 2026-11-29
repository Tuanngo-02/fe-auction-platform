import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

import { unwrapResponse } from './unwrap';

export const deleteSellerAuction = async (auctionId) => {
  const res = await api.delete(`/seller/auctions/${auctionId}`);
  return unwrapResponse(res);
};

export const useDeleteSellerAuction = ({ mutationConfig } = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: deleteSellerAuction,
    onSuccess: (data, auctionId, context) => {
      queryClient.invalidateQueries({ queryKey: ['seller-auctions'] });
      queryClient.removeQueries({ queryKey: ['seller-auction', String(auctionId)] });
      useNotifications.getState().addNotification({
        type: 'success',
        title: 'Đã xóa phiên nháp',
        message: 'Phiên đấu giá nháp đã được xóa thành công.',
      });
      onSuccess?.(data, auctionId, context);
    },
    ...restConfig,
  });
};
