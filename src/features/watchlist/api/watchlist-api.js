import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

export const getMyWatchlist = async () => {
  const res = await api.get('/me/watchlist');
  const data = res?.data ?? res;
  return Array.isArray(data) ? data : data?.items ?? data?.content ?? [];
};

export const addToWatchlist = async (auctionId) => {
  const res = await api.post(`/me/watchlist/${auctionId}`, {}, { skipErrorNotification: true });
  return res?.data ?? res;
};

export const removeFromWatchlist = async (auctionId) => {
  const res = await api.delete(`/me/watchlist/${auctionId}`, { skipErrorNotification: true });
  return res?.data ?? res;
};

export const useWatchlist = ({ enabled = true } = {}) =>
  useQuery({
    queryKey: ['my-watchlist'],
    queryFn: getMyWatchlist,
    enabled,
  });

export const useAddToWatchlist = ({ onSuccess } = {}) => {
  const qc = useQueryClient();
  const { addNotification } = useNotifications();
  return useMutation({
    mutationFn: addToWatchlist,
    onSuccess: (data, auctionId) => {
      qc.invalidateQueries({ queryKey: ['my-watchlist'] });
      qc.invalidateQueries({ queryKey: ['authenticated-user'] });
      if (data?.alreadyExists) {
        addNotification({
          type: 'info',
          title: 'Đã có trong mục yêu thích',
          message: 'Phiên đấu giá này đã được thêm vào mục yêu thích trước đó.',
        });
      } else {
        addNotification({
          type: 'success',
          title: 'Thành công',
          message: 'Đã thêm phiên đấu giá vào mục yêu thích.',
        });
      }
      onSuccess?.(data, auctionId);
    },
    onError: (err) => {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        'Không thể thêm vào danh sách yêu thích';
      addNotification({ type: 'error', title: 'Không thể thêm', message: msg });
    },
  });
};

export const useRemoveFromWatchlist = ({ onSuccess, silent = false } = {}) => {
  const qc = useQueryClient();
  const { addNotification } = useNotifications();
  return useMutation({
    mutationFn: removeFromWatchlist,
    onSuccess: (data, auctionId) => {
      qc.invalidateQueries({ queryKey: ['my-watchlist'] });
      qc.invalidateQueries({ queryKey: ['authenticated-user'] });
      if (!silent) {
        addNotification({
          type: 'success',
          title: 'Đã bỏ theo dõi',
          message: 'Đã xóa phiên khỏi danh sách yêu thích.',
        });
      }
      onSuccess?.(data, auctionId);
    },
  });
};
