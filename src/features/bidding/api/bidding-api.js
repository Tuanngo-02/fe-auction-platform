import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

export const registerForAuction = async ({ auctionId, agreedToTerms }) => {
  const res = await api.post(
    `/auctions/${auctionId}/register`,
    { agreedToTerms },
    { skipErrorNotification: true },
  );
  return res?.data ?? res;
};

export const cancelAuctionRegistration = async (auctionId) => {
  const res = await api.post(
    `/auctions/${auctionId}/cancel-registration`,
    {},
    { skipErrorNotification: true },
  );
  return res?.data ?? res;
};

export const confirmDeposit = async ({ auctionId, amount }) => {
  const res = await api.post(
    `/auctions/${auctionId}/deposit`,
    { amount },
    { skipErrorNotification: true },
  );
  return res?.data ?? res;
};

export const getParticipatedAuctions = async ({ status = '', page = 0, size = 20 } = {}) => {
  const params = { page, size };
  if (status) params.status = status;
  const res = await api.get('/me/auctions/participated', { params });
  return res?.data ?? res;
};

export const getMyBids = async ({ auctionId } = {}) => {
  const params = auctionId ? { auctionId } : {};
  const res = await api.get('/me/bids', { params });
  return res?.data ?? res;
};

export const getAuctionPublicBids = async (auctionId) => {
  const res = await api.get(`/auctions/${auctionId}/public-bids`);
  return res?.data ?? res;
};

export const getMyAuctionResults = async () => {
  const res = await api.get('/me/auction-results');
  return res?.data ?? res;
};

export const getAuctionDetail = async (auctionId) => {
  const res = await api.get(`/auctions/${auctionId}`);
  return res?.data ?? res;
};

export const useAuctionDetail = ({ auctionId, queryConfig } = {}) =>
  useQuery({
    queryKey: ['auction', String(auctionId)],
    queryFn: () => getAuctionDetail(auctionId),
    enabled: Boolean(auctionId),
    ...queryConfig,
  });

export const useParticipatedAuctions = ({
  status = '',
  page = 0,
  size = 20,
  enabled = true,
} = {}) =>
  useQuery({
    queryKey: ['my-participated-auctions', { status, page, size }],
    queryFn: () => getParticipatedAuctions({ status, page, size }),
    enabled,
  });

export const useMyBids = ({ auctionId, enabled = true } = {}) =>
  useQuery({
    queryKey: ['my-bids', { auctionId }],
    queryFn: () => getMyBids({ auctionId }),
    enabled,
  });

export const useAuctionPublicBids = ({ auctionId, enabled = true } = {}) =>
  useQuery({
    queryKey: ['auction-bids', String(auctionId)],
    queryFn: () => getAuctionPublicBids(auctionId),
    enabled: Boolean(auctionId) && enabled,
  });

export const useMyAuctionResults = ({ enabled = true } = {}) =>
  useQuery({
    queryKey: ['my-auction-results'],
    queryFn: getMyAuctionResults,
    enabled,
  });

export const useRegisterForAuction = ({ onSuccess } = {}) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: registerForAuction,
    onSuccess: (data, variables) => {
      qc.invalidateQueries({ queryKey: ['my-participated-auctions'] });
      onSuccess?.(data, variables);
    },
  });
};

export const useCancelRegistration = ({ onSuccess } = {}) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: cancelAuctionRegistration,
    onSuccess: (data, auctionId) => {
      qc.invalidateQueries({ queryKey: ['my-participated-auctions'] });
      qc.invalidateQueries({ queryKey: ['authenticated-user'] });
      onSuccess?.(data, auctionId);
    },
  });
};

export const useConfirmDeposit = ({ onSuccess } = {}) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: confirmDeposit,
    onSuccess: (data, variables) => {
      qc.invalidateQueries({ queryKey: ['my-participated-auctions'] });
      qc.invalidateQueries({ queryKey: ['authenticated-user'] });
      onSuccess?.(data, variables);
    },
  });
};
