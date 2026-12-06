import { Button } from '@/components/ui/button/button';
import { getErrorMessage } from '@/lib/api-client';

import { useCancelRegistration } from '../api/bidding-api';

export const CancelRegistrationModal = ({
  auctionId,
  productTitle,
  open,
  onClose,
  onCancelled,
}) => {
  const cancelMutation = useCancelRegistration({
    onSuccess: (data) => {
      onCancelled?.(data);
    },
  });

  if (!open || !auctionId) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bid05-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E5E5E9] bg-white p-6 shadow-xl">
        <div className="mb-3 flex items-center gap-2.5">
          <span className="material-symbols-outlined text-2xl text-[#B91C1C]">cancel</span>
          <h2 id="bid05-title" className="text-lg font-bold text-[#09080E]">
            Hủy đăng ký tham gia đấu giá
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-[#62626C]">
          Bạn có chắc muốn hủy đăng ký phiên{' '}
          <strong className="text-[#09080E]">{productTitle || `#AUC-${auctionId}`}</strong>? Nếu
          chưa đặt giá, tiền cọc đang khóa (nếu có) sẽ được hoàn lại tự động về ví của bạn.
        </p>

        {cancelMutation.isError && (
          <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">
            {getErrorMessage(cancelMutation.error)}
          </p>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={cancelMutation.isPending}
          >
            Giữ đăng ký
          </Button>
          <Button
            type="button"
            isLoading={cancelMutation.isPending}
            onClick={() => cancelMutation.mutate(auctionId)}
          >
            Xác nhận hủy
          </Button>
        </div>
      </div>
    </div>
  );
};
