import { Button } from '@/components/ui/button/button';
import { getErrorMessage } from '@/lib/api-client';
import { useUser } from '@/lib/auth';
import { formatCurrency } from '@/utils/format';

import { useConfirmDeposit } from '../api/bidding-api';

export const DepositConfirmModal = ({ auction, open, onClose, onDeposited }) => {
  const user = useUser();
  const amount = Math.round(Number(auction?.startingPrice || 0) * 0.1);

  const depositMutation = useConfirmDeposit({
    onSuccess: (data) => {
      onDeposited?.(data);
    },
  });

  if (!open || !auction) return null;

  const availableBalance = Number(user.data?.availableBalance ?? 0);
  const insufficient = availableBalance < Number(amount || 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bid02-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#E5E5E9] bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between border-b border-[#E5E5E9] pb-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded bg-[#FFF1E8] px-2 py-0.5 text-[11px] font-bold text-[#AD4300]">
              <span className="material-symbols-outlined text-xs">lock</span>
              XÁC NHẬN ĐẶT CỌC KÝ QUỸ
            </span>
            <h2 id="bid02-title" className="mt-2 text-lg font-bold text-[#09080E]">
              Khóa tiền cọc tham gia #AUC-{auction.auctionId}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#62626C] hover:bg-[#F7F7F5]"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] p-4">
            <div>
              <span className="text-xs text-[#62626C]">Số dư ví khả dụng</span>
              <div className="mt-1 font-mono text-base font-bold text-[#166534]">
                {formatCurrency(availableBalance)}
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs text-[#62626C]">Số tiền sẽ khóa</span>
              <div className="mt-1 font-mono text-base font-bold text-[#09080E]">
                {formatCurrency(amount)}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] p-3.5 text-xs text-[#62626C]">
            <div className="flex items-center justify-between">
              <span>Giá khởi điểm phiên đấu giá:</span>
              <strong className="font-mono text-[#09080E]">
                {formatCurrency(auction.startingPrice ?? 0)}
              </strong>
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span>Quy định tiền đặt cọc (10% giá khởi điểm):</span>
              <strong className="font-mono text-[#FE6807]">{formatCurrency(amount)}</strong>
            </div>
          </div>

          <p className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs leading-relaxed text-[#854D0E]">
            Sau khi đặt cọc, bạn không thể tự hủy tham gia phiên này. Muốn ngừng, bạn cần gửi khiếu
            nại để bộ phận hỗ trợ xem xét.
          </p>

          {insufficient && (
            <p className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#854D0E]">
              Số dư ví khả dụng hiện tại chưa đủ để khóa khoản cọc này.
            </p>
          )}

          {depositMutation.isError && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
              {getErrorMessage(depositMutation.error)}
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={depositMutation.isPending}
          >
            Để sau
          </Button>
          <Button
            type="button"
            isLoading={depositMutation.isPending}
            disabled={insufficient || !amount || amount <= 0}
            onClick={() => depositMutation.mutate({ auctionId: auction.auctionId, amount })}
          >
            Xác nhận đặt cọc
          </Button>
        </div>
      </div>
    </div>
  );
};
