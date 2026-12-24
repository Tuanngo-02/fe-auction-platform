import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { paths } from '@/config/paths';
import { getErrorMessage } from '@/lib/api-client';
import { formatCurrency } from '@/utils/format';

import { useRegisterForAuction } from '../api/bidding-api';

/** Mỗi lần mở là một lần đăng ký mới nên phải tích đồng ý lại từ đầu. */
export const RegisterAuctionModal = ({ auction, open, ...props }) =>
  open && auction ? <RegisterAuctionDialog auction={auction} {...props} /> : null;

const RegisterAuctionDialog = ({ auction, onClose, onRegistered }) => {
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const registerMutation = useRegisterForAuction({
    onSuccess: (data) => {
      onRegistered?.(data);
    },
  });

  const product = auction.product || {};
  const depositAmount = Math.round(Number(auction.startingPrice || 0) * 0.1);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bid01-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#E5E5E9] bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between border-b border-[#E5E5E9] pb-3">
          <div>
            <span className="inline-block rounded bg-[#09080E] px-2 py-0.5 font-mono text-[11px] font-bold text-white">
              LÔ #AUC-{auction.auctionId}
            </span>
            <h2 id="bid01-title" className="mt-2 text-lg font-bold text-[#09080E]">
              Đăng ký tham gia phiên đấu giá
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
          <p className="text-sm font-semibold text-[#09080E]">
            {product.productName || `Phiên đấu giá #AUC-${auction.auctionId}`}
          </p>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] p-4">
            <div>
              <span className="text-xs uppercase tracking-wider text-[#62626C]">Giá khởi điểm</span>
              <div className="mt-1 font-mono text-base font-bold text-[#09080E]">
                {formatCurrency(auction.startingPrice)}
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs uppercase tracking-wider text-[#62626C]">
                Tiền đặt trước (10%)
              </span>
              <div className="mt-1 font-mono text-base font-bold text-[#AD4300]">
                {formatCurrency(depositAmount)}
              </div>
            </div>
          </div>

          <div className="space-y-2 text-xs text-[#62626C]">
            <div className="flex justify-between border-b border-[#E5E5E9]/60 py-1.5">
              <span>Phương thức đấu giá</span>
              <span className="font-semibold text-[#09080E]">Trả giá lên liên tục trực tuyến</span>
            </div>
            <div className="flex justify-between border-b border-[#E5E5E9]/60 py-1.5">
              <span>Bước giá áp dụng</span>
              <span className="font-mono font-semibold text-[#09080E]">
                {formatCurrency(auction.bidIncrement)}
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs leading-relaxed text-[#854D0E]">
            Sau khi đặt cọc, bạn không thể tự hủy tham gia phiên. Nếu muốn ngừng, bạn cần gửi khiếu
            nại để bộ phận hỗ trợ xem xét.
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[#09080E]">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#FE6807]"
            />
            <span>
              Tôi đã đọc và đồng ý với{' '}
              <Link
                to={paths.rules.getHref()}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#a23f00] underline"
              >
                Quy chế đấu giá
              </Link>{' '}
              của AuctionHub.
            </span>
          </label>

          {registerMutation.isError && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
              {getErrorMessage(registerMutation.error)}
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={registerMutation.isPending}
          >
            Hủy
          </Button>
          <Button
            type="button"
            isLoading={registerMutation.isPending}
            disabled={!agreedToTerms}
            onClick={() => registerMutation.mutate({ auctionId: auction.auctionId, agreedToTerms })}
          >
            Xác nhận đăng ký tham gia
          </Button>
        </div>
      </div>
    </div>
  );
};
