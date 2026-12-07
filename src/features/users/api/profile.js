import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

export const updateProfile = (data) => api.put('/users/me', data);

export const uploadAvatar = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/users/me/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const changePassword = (data) => api.patch('/users/me/password', data);

export const submitSellerVerification = (data) =>
  api.post('/users/me/seller-verification', data, { skipErrorNotification: true });

export const getSellerPublicProfile = async (sellerId) => {
  const res = await api.get(`/sellers/${sellerId}/profile`);
  return res?.data ?? res;
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { addNotification } = useNotifications();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authenticated-user'] });
      addNotification({ type: 'success', title: 'Thành công', message: 'Đã cập nhật hồ sơ' });
    },
  });
};

export const useChangePassword = ({ onSuccess } = {}) => {
  const { addNotification } = useNotifications();
  return useMutation({
    mutationFn: changePassword,
    onSuccess: (...args) => {
      addNotification({
        type: 'success',
        title: 'Thành công',
        message: 'Đã đổi mật khẩu, vui lòng đăng nhập lại',
      });
      onSuccess?.(...args);
    },
  });
};

export const useSubmitSellerVerification = () => {
  const queryClient = useQueryClient();
  const { addNotification } = useNotifications();
  return useMutation({
    mutationFn: submitSellerVerification,
    onSuccess: () => {
      queryClient.setQueryData(
        ['authenticated-user'],
        (user) => user && { ...user, sellerStatus: 'PENDING', sellerVerificationReason: null },
      );
      queryClient.invalidateQueries({ queryKey: ['authenticated-user'] });
      addNotification({
        type: 'success',
        title: 'Đã gửi yêu cầu',
        message: 'Hồ sơ xác minh người bán đang chờ duyệt',
      });
    },
  });
};

export const useUploadAvatar = () => {
  const queryClient = useQueryClient();
  const { addNotification } = useNotifications();
  return useMutation({
    mutationFn: uploadAvatar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authenticated-user'] });
      addNotification({
        type: 'success',
        title: 'Thành công',
        message: 'Đã cập nhật ảnh đại diện',
      });
    },
  });
};

export const useSellerPublicProfile = (sellerId) =>
  useQuery({
    queryKey: ['seller-profile', sellerId],
    queryFn: () => getSellerPublicProfile(sellerId),
    enabled: Boolean(sellerId),
  });
