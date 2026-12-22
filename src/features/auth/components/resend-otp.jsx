import { useEffect, useState } from 'react';

import { getErrorMessage } from '@/lib/api-client';

export const RESEND_COOLDOWN_SECONDS = 60;

/** Đếm lùi theo mốc thời gian thật, nên vẫn đúng khi tab bị trình duyệt làm chậm lúc chạy nền. */
const useCooldown = (seconds) => {
  const [until, setUntil] = useState(() => Date.now() + seconds * 1000);
  const [now, setNow] = useState(() => Date.now());
  const remaining = Math.max(0, Math.ceil((until - now) / 1000));
  const running = remaining > 0;

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running, until]);

  const restart = () => {
    const start = Date.now();
    setNow(start);
    setUntil(start + seconds * 1000);
  };

  return { remaining, restart };
};

/**
 * Nút "Gửi lại mã" dưới ô nhập OTP. Bắt đầu đếm ngược ngay vì mã đầu tiên vừa được gửi trước khi mở màn hình này.
 * `onResend` trả về Promise: thành công thì đếm lại từ đầu, lỗi thì cho bấm lại ngay.
 */
export const ResendOtp = ({ onResend, disabled = false }) => {
  const { remaining, restart } = useCooldown(RESEND_COOLDOWN_SECONDS);
  const [state, setState] = useState({ status: 'idle', error: null });
  const sending = state.status === 'sending';

  const handleClick = async () => {
    setState({ status: 'sending', error: null });
    try {
      await onResend();
      restart();
      setState({ status: 'sent', error: null });
    } catch (error) {
      setState({ status: 'error', error });
    }
  };

  return (
    <div className="space-y-2 text-center text-sm">
      {state.status === 'sent' && (
        <p role="status" className="rounded-md bg-green-50 p-3 text-green-800">
          Đã gửi mã mới. Hãy dùng mã trong email gần nhất, mã cũ không còn hiệu lực.
        </p>
      )}
      {state.status === 'error' && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-red-700">
          {getErrorMessage(state.error)}
        </p>
      )}
      <p className="text-[#62626C]">
        Chưa nhận được mã?{' '}
        <button
          type="button"
          onClick={handleClick}
          disabled={disabled || sending || remaining > 0}
          className="font-semibold text-[#a23f00] hover:underline disabled:cursor-not-allowed disabled:text-[#7B7B85] disabled:no-underline"
        >
          {sending ? 'Đang gửi...' : remaining > 0 ? `Gửi lại sau ${remaining} giây` : 'Gửi lại mã'}
        </button>
      </p>
    </div>
  );
};
