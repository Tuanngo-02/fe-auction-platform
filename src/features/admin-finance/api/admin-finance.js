import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api, getErrorMessage } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

const BASE = '/admin/finance';
const unwrap = (res) => res?.data ?? res;

const clean = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null),
  );

export const useFinanceOverview = (params = {}) =>
  useQuery({
    queryKey: ['admin-finance', 'overview', clean(params)],
    queryFn: async () => unwrap(await api.get(`${BASE}/overview`, { params: clean(params) })) || {},
  });

export const useFinanceTopups = (params = {}) =>
  useQuery({
    queryKey: ['admin-finance', 'topups', clean(params)],
    queryFn: async () => unwrap(await api.get(`${BASE}/topups`, { params: clean(params) })) || {},
  });

export const useFinanceWithdrawals = (params = {}) =>
  useQuery({
    queryKey: ['admin-finance', 'withdrawals', clean(params)],
    queryFn: async () =>
      unwrap(await api.get(`${BASE}/withdrawals`, { params: clean(params) })) || {},
  });

export const useFinanceWithdrawalDetail = (withdrawalId) =>
  useQuery({
    queryKey: ['admin-finance', 'withdrawal', String(withdrawalId)],
    queryFn: async () => unwrap(await api.get(`${BASE}/withdrawals/${withdrawalId}`)),
    enabled: Boolean(withdrawalId),
  });

export const useProcessWithdrawal = () => {
  const qc = useQueryClient();
  const { addNotification } = useNotifications();
  return useMutation({
    mutationFn: async ({ withdrawalId, action, rejectReason }) =>
      unwrap(
        await api.patch(
          `${BASE}/withdrawals/${withdrawalId}/process`,
          { action, rejectReason },
          { skipErrorNotification: true },
        ),
      ),
    onSuccess: (data, vars) => {
      qc.invalidateQueries({ queryKey: ['admin-finance'] });
      addNotification({
        type: 'success',
        title: vars.action === 'APPROVE' ? 'Đã duyệt rút tiền' : 'Đã từ chối rút tiền',
        message: `Yêu cầu #WD-${vars.withdrawalId} đã chuyển sang trạng thái ${data?.status}.`,
      });
    },
    onError: (err) => {
      addNotification({
        type: 'error',
        title: 'Xử lý rút tiền thất bại',
        message: getErrorMessage(err),
      });
    },
  });
};

export const useFinanceDeposits = (params = {}) =>
  useQuery({
    queryKey: ['admin-finance', 'deposits', clean(params)],
    queryFn: async () => unwrap(await api.get(`${BASE}/deposits`, { params: clean(params) })) || {},
  });

export const useFinanceDepositDetail = (depositId) =>
  useQuery({
    queryKey: ['admin-finance', 'deposit', String(depositId)],
    queryFn: async () => unwrap(await api.get(`${BASE}/deposits/${depositId}`)),
    enabled: Boolean(depositId),
  });

export const useFinanceAuctionPayments = (params = {}) =>
  useQuery({
    queryKey: ['admin-finance', 'auction-payments', clean(params)],
    queryFn: async () =>
      unwrap(await api.get(`${BASE}/auction-payments`, { params: clean(params) })) || {},
  });

export const useFinancePaymentDetail = (paymentId) =>
  useQuery({
    queryKey: ['admin-finance', 'payment', String(paymentId)],
    queryFn: async () => unwrap(await api.get(`${BASE}/payments/${paymentId}`)),
    enabled: Boolean(paymentId),
  });

export const useFinanceRevenue = (params = {}) =>
  useQuery({
    queryKey: ['admin-finance', 'revenue', clean(params)],
    queryFn: async () => unwrap(await api.get(`${BASE}/revenue`, { params: clean(params) })) || {},
  });

export const useFinanceFeePolicy = () =>
  useQuery({
    queryKey: ['admin-finance', 'fee-policy'],
    queryFn: async () => unwrap(await api.get(`${BASE}/fee-policy`)) || {},
  });

export const useUpdateFeePolicy = () => {
  const qc = useQueryClient();
  const { addNotification } = useNotifications();
  return useMutation({
    mutationFn: async (body) =>
      unwrap(await api.put(`${BASE}/fee-policy`, body, { skipErrorNotification: true })),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-finance', 'fee-policy'] });
      qc.invalidateQueries({ queryKey: ['admin-finance', 'revenue'] });
      addNotification({
        type: 'success',
        title: 'Đã cập nhật chính sách phí',
        message: 'Cấu hình tỷ lệ phí dịch vụ và tiền đặt cọc đã được lưu.',
      });
    },
    onError: (err) => {
      addNotification({
        type: 'error',
        title: 'Cập nhật chính sách phí thất bại',
        message: getErrorMessage(err),
      });
    },
  });
};

export const useFinanceTransactions = (params = {}) =>
  useQuery({
    queryKey: ['admin-finance', 'transactions', clean(params)],
    queryFn: async () =>
      unwrap(await api.get(`${BASE}/transactions`, { params: clean(params) })) || {},
  });

export const useFinanceAbnormalTransactions = (params = {}) =>
  useQuery({
    queryKey: ['admin-finance', 'abnormal-transactions', clean(params)],
    queryFn: async () =>
      unwrap(await api.get(`${BASE}/abnormal-transactions`, { params: clean(params) })) || {},
  });

export const useProcessAbnormalTransaction = () => {
  const qc = useQueryClient();
  const { addNotification } = useNotifications();
  return useMutation({
    mutationFn: async ({ alertId, resolution, note }) =>
      unwrap(
        await api.patch(
          `${BASE}/abnormal-transactions/${alertId}/process`,
          { resolution, note },
          { skipErrorNotification: true },
        ),
      ),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['admin-finance'] });
      addNotification({
        type: 'success',
        title: 'Đã đối soát giao dịch bất thường',
        message: `Cảnh báo #ALT-${vars.alertId} đã được xử lý.`,
      });
    },
    onError: (err) => {
      addNotification({
        type: 'error',
        title: 'Đối soát thất bại',
        message: getErrorMessage(err),
      });
    },
  });
};

export const useExportFinancialReport = () => {
  const { addNotification } = useNotifications();
  return useMutation({
    mutationFn: async (body) =>
      unwrap(await api.post(`${BASE}/reports/export`, body || {}, { skipErrorNotification: true })),
    onSuccess: (data) => {
      if (data?.fileUrl) {
        const a = document.createElement('a');
        a.href = data.fileUrl;
        a.download = data.fileName || 'auctionhub-finance-report.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
      addNotification({
        type: 'success',
        title: 'Xuất báo cáo tài chính thành công',
        message: data?.fileName || 'Báo cáo tài chính đã được tạo.',
      });
    },
    onError: (err) => {
      addNotification({
        type: 'error',
        title: 'Xuất báo cáo thất bại',
        message: getErrorMessage(err),
      });
    },
  });
};

export const useFinanceRefunds = (params = {}) =>
  useQuery({
    queryKey: ['admin-finance', 'refunds', clean(params)],
    queryFn: async () => unwrap(await api.get(`${BASE}/refunds`, { params: clean(params) })) || {},
  });

export const useProcessRefund = () => {
  const qc = useQueryClient();
  const { addNotification } = useNotifications();
  return useMutation({
    mutationFn: async ({ refundId, action, reason }) =>
      unwrap(
        await api.patch(
          `${BASE}/refunds/${refundId}/process`,
          { action, reason },
          { skipErrorNotification: true },
        ),
      ),
    onSuccess: (data, vars) => {
      qc.invalidateQueries({ queryKey: ['admin-finance'] });
      addNotification({
        type: 'success',
        title: vars.action === 'APPROVE' ? 'Đã phê duyệt hoàn tiền' : 'Đã từ chối hoàn tiền',
        message: `Yêu cầu hoàn tiền #REF-${vars.refundId} đã chuyển sang ${data?.status}.`,
      });
    },
    onError: (err) => {
      addNotification({
        type: 'error',
        title: 'Xử lý hoàn tiền thất bại',
        message: getErrorMessage(err),
      });
    },
  });
};
