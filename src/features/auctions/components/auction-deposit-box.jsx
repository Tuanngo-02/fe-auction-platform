import { useState } from 'react';
import { Link, useLocation } from 'react-router';

import { ConfirmDialog } from '@/components/ui/dialog/confirm-dialog';
import { paths } from '@/config/paths';
import { useUser } from '@/lib/auth';
import { formatCurrency } from '@/utils/format';

import { useAuctionDeposit, useCancelRegistration, usePlaceDeposit } from '../api/auction-deposit';

const btn =
  'inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg px-4 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50';

/** Khối đăng ký + đặt cọc của Bidder trên trang chi tiết phiên (UC-AUT-BID-03/04/13). */
export const AuctionDepositBox = ({ auctionId, auctionStatus }) => {
  const user = useUser();
  const location = useLocation();
  const loggedIn = Boolean(user.data);
  const deposit = useAuctionDeposit({ auctionId, enabled: loggedIn });
  const [confirm, setConfirm] = useState(null);
  const place = usePlaceDeposit(auctionId, { onSuccess: () => setConfirm(null) });
  const cancel = useCancelRegistration(auctionId, { onSuccess: () => setConfirm(null) });

  const open = auctionStatus === 'SCHEDULED' || auctionStatus === 'ACTIVE';

  if (!loggedIn) {
    if (!open) return null;
    return (
      <div className="rounded-xl border border-[#E5E5E9] bg-white p-5">
        <p className="text-sm font-semibold text-[#09080E]">
          Đăng nhập để đăng ký và đặt cọc tham gia phiên.
        </p>
        <Link
          to={paths.auth.login.getHref(location.pathname)}
          className={`${btn} mt-3 bg-[#FE6807] font-bold text-[#09080E] hover:bg-[#E05800]`}
        >
          Đăng nhập
        </Link>
      </div>
    );
  }

  if (deposit.isLoading) {
    return <div className="h-32 animate-pulse rounded-xl border border-[#E5E5E9] bg-white" />;
  }
  const d = deposit.data;
  if (deposit.isError || !d) return null;
  if (d.ownAuction) return null;
  if (!open && !d.depositStatus) return null;

  const registered = d.registered;
  const lacking = Math.max(0, Number(d.requiredAmount) - Number(d.availableBalance));

  return (
    <div className="space-y-4 rounded-xl border border-[#FE6807]/30 bg-[#FFFBF5] p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#AD4300]">
            Tiền cọc tham gia
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#09080E]">
            {formatCurrency(d.requiredAmount)}
          </p>
          <p className="text-xs text-[#62626C]">
            {Math.round(Number(d.depositRate) * 100)}% giá khởi điểm · khóa từ số dư ví
          </p>
        </div>
        {registered ? (
          <span className="rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-[11px] font-bold text-[#166534]">
            Đã đăng ký · Đang khóa cọc
          </span>
        ) : d.depositStatus === 'RELEASED' ? (
          <span className="rounded-full border border-[#E5E5E9] bg-[#F4F4F2] px-2.5 py-0.5 text-[11px] font-bold text-[#62626C]">
            Cọc đã hoàn
          </span>
        ) : null}
      </div>

      <p className="text-sm text-[#62626C]">
        Số dư khả dụng:{' '}
        <strong className="text-[#09080E]">{formatCurrency(d.availableBalance)}</strong>
      </p>

      {registered ? (
        <div className="space-y-2">
          <p className="text-xs text-[#62626C]">
            Cọc được hoàn tự động khi phiên kết thúc nếu bạn không thắng; nếu thắng, cọc được khấu
            trừ vào thanh toán.
          </p>
          {d.canCancel && (
            <button
              type="button"
              onClick={() => setConfirm('cancel')}
              className={`${btn} border border-[#FCA5A5] bg-[#FEF2F2] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]`}
            >
              Hủy đăng ký & hoàn cọc
            </button>
          )}
          <Link
            to={paths.app.deposits.getHref()}
            className="block text-center text-xs font-semibold text-[#AD4300] hover:underline"
          >
            Xem các khoản cọc của tôi
          </Link>
        </div>
      ) : d.canDeposit ? (
        <button
          type="button"
          onClick={() => setConfirm('place')}
          className={`${btn} bg-[#FE6807] font-bold text-[#09080E] hover:bg-[#E05800]`}
        >
          <span className="material-symbols-outlined text-[20px]">lock</span>
          Đăng ký & đặt cọc
        </button>
      ) : (
        <div className="space-y-2">
          {d.reason && (
            <p className="rounded-lg bg-[#FFFBEB] p-3 text-xs text-[#854D0E]">{d.reason}</p>
          )}
          {lacking > 0 && open && (
            <Link
              to={paths.app.walletTopup.getHref()}
              className={`${btn} bg-[#09080E] font-semibold text-white hover:bg-[#2f3039]`}
            >
              Nạp thêm {formatCurrency(lacking)}
            </Link>
          )}
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm === 'place'}
        onClose={() => setConfirm(null)}
        onConfirm={() => place.mutate()}
        isLoading={place.isPending}
        variant="primary"
        icon="lock"
        title="Xác nhận đặt cọc"
        description={`Hệ thống sẽ khóa ${formatCurrency(d.requiredAmount)} từ số dư khả dụng để bạn tham gia phiên #AUC-${auctionId}. Tiền đang khóa không thể chi tiêu hoặc rút.`}
        confirmText="Khóa cọc"
        cancelText="Để sau"
      />
      <ConfirmDialog
        isOpen={confirm === 'cancel'}
        onClose={() => setConfirm(null)}
        onConfirm={() => cancel.mutate()}
        isLoading={cancel.isPending}
        variant="warning"
        title="Hủy đăng ký phiên?"
        description={`${formatCurrency(d.depositAmount)} tiền cọc sẽ được hoàn ngay về số dư khả dụng.`}
        confirmText="Hủy đăng ký"
        cancelText="Giữ đăng ký"
      />
    </div>
  );
};
