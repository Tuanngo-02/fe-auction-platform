import { useMutation } from '@tanstack/react-query';

import { api, getErrorMessage } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

export const reportAuction = async ({ auctionId, reason, reportContent }) => {
  const res = await api.post(
    `/auctions/${auctionId}/reports`,
    { reason, reportContent },
    { skipErrorNotification: true },
  );
  return res?.data ?? res;
};

export const useReportAuction = ({ onSuccess } = {}) => {
  const { addNotification } = useNotifications();
  return useMutation({
    mutationFn: reportAuction,
    onSuccess: (data) => {
      addNotification({
        type: 'success',
        title: 'Đã gửi báo cáo',
        message: 'Báo cáo vi phạm đã được tiếp nhận và chuyển tới Ban Thanh tra.',
      });
      onSuccess?.(data);
    },
    onError: (err) => {
      addNotification({
        type: 'error',
        title: 'Không thể gửi báo cáo',
        message: getErrorMessage(err),
      });
    },
  });
};
