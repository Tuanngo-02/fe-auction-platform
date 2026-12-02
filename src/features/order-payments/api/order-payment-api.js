import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api, getErrorMessage } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

export const getOrderPaymentSummary = async (orderId) => {
  const res = await api.get(`/orders/${orderId}/payments/summary`);
  return res?.data ?? res;
};

export const requestPaymentOtp = async ({ orderId, paymentMethod }) => {
  const res = await api.post(
    `/orders/${orderId}/payments/request-otp`,
    { paymentMethod },
    { skipErrorNotification: true },
  );
  return res?.data ?? res;
};

export const payWinningAuction = async ({ orderId, paymentMethod, amount, addressId, otpCode }) => {
  const res = await api.post(
    `/orders/${orderId}/payments`,
    { paymentMethod, amount, addressId, otpCode },
    { skipErrorNotification: true },
  );
  return res?.data ?? res;
};

export const getOrderPaymentResult = async (orderId) => {
  const res = await api.get(`/orders/${orderId}/payments/result`);
  return res?.data ?? res;
};

export const getBidderOrders = async ({ status, q } = {}) => {
  const params = {};
  if (status) params.status = status;
  if (q) params.q = q;
  const res = await api.get('/me/orders', { params });
  return res?.data ?? res;
};

export const getBidderOrderDetail = async (orderId) => {
  const res = await api.get(`/me/orders/${orderId}`);
  return res?.data ?? res;
};

export const useOrderPaymentSummary = (orderId) =>
  useQuery({
    queryKey: ['order-payment-summary', String(orderId)],
    queryFn: () => getOrderPaymentSummary(orderId),
    enabled: Boolean(orderId),
  });

export const useOrderPaymentResult = (orderId) =>
  useQuery({
    queryKey: ['order-payment-result', String(orderId)],
    queryFn: () => getOrderPaymentResult(orderId),
    enabled: Boolean(orderId),
  });

export const useBidderOrders = ({ status = '', q = '' } = {}) =>
  useQuery({
    queryKey: ['bidder-orders', status, q],
    queryFn: () => getBidderOrders({ status, q }),
  });

export const useBidderOrderDetail = (orderId) =>
  useQuery({
    queryKey: ['bidder-order', String(orderId)],
    queryFn: () => getBidderOrderDetail(orderId),
    enabled: Boolean(orderId),
  });

export const useRequestPaymentOtp = () => {
  const { addNotification } = useNotifications();
  return useMutation({
    mutationFn: requestPaymentOtp,
    onSuccess: (data) => {
      addNotification({
        type: 'success',
        title: 'Đã gửi mã OTP',
        message: `Mã xác nhận thanh toán đã được gửi tới ${data?.email || 'email của bạn'}.`,
      });
    },
    onError: (err) => {
      addNotification({
        type: 'error',
        title: 'Không thể gửi mã OTP',
        message: getErrorMessage(err),
      });
    },
  });
};

export const usePayWinningAuction = ({ onSuccess } = {}) => {
  const qc = useQueryClient();
  const { addNotification } = useNotifications();
  return useMutation({
    mutationFn: payWinningAuction,
    onSuccess: (data, variables) => {
      qc.invalidateQueries({ queryKey: ['order-payment-summary', String(variables.orderId)] });
      qc.invalidateQueries({ queryKey: ['order-payment-result', String(variables.orderId)] });
      qc.invalidateQueries({ queryKey: ['bidder-orders'] });
      qc.invalidateQueries({ queryKey: ['bidder-order', String(variables.orderId)] });
      qc.invalidateQueries({ queryKey: ['my-auction-results'] });
      qc.invalidateQueries({ queryKey: ['authenticated-user'] });
      qc.invalidateQueries({ queryKey: ['wallet'] });
      addNotification({
        type: 'success',
        title: 'Thanh toán thành công',
        message: `Đơn hàng #ORD-${variables.orderId} đã chuyển sang trạng thái chờ giao.`,
      });
      onSuccess?.(data, variables);
    },
    onError: (err) => {
      addNotification({
        type: 'error',
        title: 'Thanh toán thất bại',
        message: getErrorMessage(err),
      });
    },
  });
};
