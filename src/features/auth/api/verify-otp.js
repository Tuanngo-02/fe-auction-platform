import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

export const verifyEmailOtp = ({ email, otpCode }) => {
  return api.post('/auth/verify-email-otp', { email, otpCode }, { skipErrorNotification: true });
};

export const resendVerifyEmailOtp = (emailOrPhone) => {
  return api.post(
    '/auth/resend-verify-email-otp',
    { emailOrPhone },
    { skipErrorNotification: true },
  );
};

export const useVerifyEmailOtp = ({ onSuccess } = {}) => {
  return useMutation({
    mutationFn: verifyEmailOtp,
    onSuccess,
  });
};
