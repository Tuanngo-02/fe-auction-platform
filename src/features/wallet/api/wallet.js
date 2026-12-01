import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

const unwrap = (res) => (res && typeof res === 'object' && 'data' in res ? res.data : res);

const toPage = (data, page, size) => ({
  items: Array.isArray(data?.items) ? data.items : [],
  totalElements: Number(data?.totalElements ?? 0),
  page: Number(data?.page ?? page),
  size: Number(data?.size ?? size),
});

const clean = (params) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v != null && v !== 'ALL'),
  );

// ---------------------------------------------------------------- Queries

export const useWalletOverview = (queryConfig = {}) =>
  useQuery({
    queryKey: ['wallet', 'overview'],
    queryFn: async () => unwrap(await api.get('/me/wallet')),
    ...queryConfig,
  });

export const useWalletTransactions = (params = {}) => {
  const { page = 0, size = 10 } = params;
  return useQuery({
    queryKey: ['wallet', 'transactions', params],
    queryFn: async () =>
      toPage(
        unwrap(await api.get('/me/wallet/transactions', { params: clean(params) })),
        page,
        size,
      ),
    placeholderData: keepPreviousData,
  });
};

export const useWalletTransaction = (transactionId) =>
  useQuery({
    queryKey: ['wallet', 'transaction', transactionId],
    queryFn: async () => unwrap(await api.get(`/me/wallet/transactions/${transactionId}`)),
    enabled: transactionId != null,
  });

export const useTopup = (referenceCode, queryConfig = {}) =>
  useQuery({
    queryKey: ['wallet', 'topup', referenceCode],
    queryFn: async () =>
      unwrap(await api.get(`/me/wallet/topups/${encodeURIComponent(referenceCode)}`)),
    enabled: Boolean(referenceCode),
    ...queryConfig,
  });

export const useWithdrawals = ({ page = 0, size = 5 } = {}) =>
  useQuery({
    queryKey: ['wallet', 'withdrawals', page, size],
    queryFn: async () =>
      toPage(
        unwrap(await api.get('/me/wallet/withdrawals', { params: { page, size } })),
        page,
        size,
      ),
    placeholderData: keepPreviousData,
  });

export const useLastBankAccount = () =>
  useQuery({
    queryKey: ['wallet', 'bank-account'],
    queryFn: async () => unwrap(await api.get('/me/wallet/bank-account')) || {},
  });

export const useDepositSummary = () =>
  useQuery({
    queryKey: ['wallet', 'deposits', 'summary'],
    queryFn: async () => unwrap(await api.get('/me/deposits/summary')) || {},
  });

export const useMyDeposits = (params = {}) => {
  const { page = 0, size = 10 } = params;
  return useQuery({
    queryKey: ['wallet', 'deposits', 'list', params],
    queryFn: async () =>
      toPage(unwrap(await api.get('/me/deposits', { params: clean(params) })), page, size),
    placeholderData: keepPreviousData,
  });
};

export const useMyDeposit = (depositId) =>
  useQuery({
    queryKey: ['wallet', 'deposits', 'detail', depositId],
    queryFn: async () => unwrap(await api.get(`/me/deposits/${depositId}`)),
    enabled: depositId != null,
  });

// ---------------------------------------------------------------- Mutations

const useWalletMutation = (mutationFn, options = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    ...options,
    mutationFn,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      options.onSuccess?.(...args);
    },
  });
};

export const useCreateTopup = (options) =>
  useWalletMutation(
    async ({ amount, gateway }) => unwrap(await api.post('/me/wallet/topups', { amount, gateway })),
    options,
  );

export const useCompleteSandbox = (options) =>
  useWalletMutation(
    async ({ referenceCode, result }) =>
      unwrap(
        await api.post(`/payment-gateway/sandbox/${encodeURIComponent(referenceCode)}/complete`, {
          result,
        }),
      ),
    options,
  );

/** Chỉ dev/test: giả lập SePay báo đã nhận tiền (backend trả 404 khi tắt). */
export const useSimulateSepay = (options) =>
  useWalletMutation(
    async (referenceCode) =>
      unwrap(
        await api.post(`/payment-gateway/sepay/simulate/${encodeURIComponent(referenceCode)}`),
      ),
    options,
  );

export const useRequestWithdrawal = (options) =>
  useWalletMutation(
    async (body) => unwrap(await api.post('/me/wallet/withdrawals', body)),
    options,
  );

export const useCancelWithdrawal = (options) =>
  useWalletMutation(
    async (withdrawalId) => unwrap(await api.post(`/me/wallet/withdrawals/${withdrawalId}/cancel`)),
    options,
  );
