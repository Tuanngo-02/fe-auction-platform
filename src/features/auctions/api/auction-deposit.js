import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

const unwrap = (res) => (res && typeof res === 'object' && 'data' in res ? res.data : res);

export const useAuctionDeposit = ({ auctionId, enabled = true } = {}) =>
  useQuery({
    queryKey: ['auctions', auctionId, 'deposit'],
    queryFn: async () => unwrap(await api.get(`/auctions/${auctionId}/deposit`)),
    enabled: Boolean(auctionId) && enabled,
  });

const useDepositMutation = (auctionId, path, options = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    ...options,
    mutationFn: async () => unwrap(await api.post(`/auctions/${auctionId}/${path}`)),
    onSuccess: (data, ...rest) => {
      queryClient.setQueryData(['auctions', auctionId, 'deposit'], data);
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['auctions', auctionId] });
      options.onSuccess?.(data, ...rest);
    },
  });
};

/** Đăng ký tham gia + khóa tiền cọc từ ví. */
export const usePlaceDeposit = (auctionId, options) =>
  useDepositMutation(auctionId, 'deposit', options);

/** Hủy đăng ký trước giờ mở phiên, hoàn cọc về ví. */
export const useCancelRegistration = (auctionId, options) =>
  useDepositMutation(auctionId, 'cancel-registration', options);
