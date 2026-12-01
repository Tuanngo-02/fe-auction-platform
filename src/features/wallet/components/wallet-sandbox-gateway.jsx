import { useNavigate } from 'react-router';

import { formatCurrency, formatDateTime } from '@/utils/format';

import { useCompleteSandbox, useTopup } from '../api/wallet';
import { useWalletPaths } from '../utils/wallet-meta';

import {
  ActionButton,
  ActionLink,
  Card,
  ErrorBlock,
  LoadingBlock,
  TopupStepper,
} from './wallet-ui';

/**
 * Trang thanh toán của cổng Sandbox (giả lập cổng bên ngoài). Người dùng chọn kết quả, FE gọi callback của cổng,
 * sau đó chuyển sang WAL-03 để đọc kết quả do backend xác nhận.
 */
export const WalletSandboxGateway = ({ referenceCode }) => {
  const wp = useWalletPaths();
  const navigate = useNavigate();
  const topup = useTopup(referenceCode);
  const complete = useCompleteSandbox({
    onSuccess: () => navigate(wp.topupResult(referenceCode), { replace: true }),
  });

  if (topup.isLoading) return <LoadingBlock label="Đang kết nối cổng thanh toán..." />;
  if (topup.isError || !topup.data) {
    return <ErrorBlock message="Không tìm thấy giao dịch nạp tiền." />;
  }
  const tx = topup.data.transaction;
  const pending = tx.status === 'PENDING';

  return (
    <div className="mx-auto w-full max-w-[720px] space-y-6 py-2">
      <TopupStepper current={2} />
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between bg-[#09080E] px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#FE6807]">terminal</span>
            <span className="font-bold">{topup.data.gatewayName}</span>
          </div>
          <span className="rounded-full border border-white/30 px-2 py-0.5 text-[11px] font-semibold">
            MÔI TRƯỜNG TEST
          </span>
        </div>
        <div className="space-y-5 p-6">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-[#62626C]">
              Số tiền thanh toán
            </p>
            <p className="mt-1 text-4xl font-extrabold text-[#09080E]">
              {formatCurrency(tx.amount)}
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-3 rounded-lg bg-[#F7F7F5] p-4 text-sm">
            <dt className="text-[#62626C]">Mã giao dịch</dt>
            <dd className="text-right font-mono font-semibold text-[#09080E]">
              {tx.referenceCode}
            </dd>
            <dt className="text-[#62626C]">Đơn vị nhận</dt>
            <dd className="text-right font-semibold text-[#09080E]">AuctionHub – Ví coin</dd>
            <dt className="text-[#62626C]">Khởi tạo lúc</dt>
            <dd className="text-right text-[#09080E]">{formatDateTime(tx.createdAt)}</dd>
          </dl>
          {pending ? (
            <>
              <p className="text-center text-sm text-[#62626C]">
                Chọn kết quả giao dịch để giả lập phản hồi của cổng thanh toán:
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <ActionButton
                  icon="check_circle"
                  loading={complete.isPending && complete.variables?.result === 'SUCCESS'}
                  disabled={complete.isPending}
                  onClick={() => complete.mutate({ referenceCode, result: 'SUCCESS' })}
                >
                  Thanh toán thành công
                </ActionButton>
                <ActionButton
                  variant="danger"
                  icon="error"
                  disabled={complete.isPending}
                  onClick={() => complete.mutate({ referenceCode, result: 'FAILED' })}
                >
                  Thanh toán thất bại
                </ActionButton>
                <ActionButton
                  variant="secondary"
                  icon="block"
                  disabled={complete.isPending}
                  onClick={() => complete.mutate({ referenceCode, result: 'CANCELLED' })}
                >
                  Hủy giao dịch
                </ActionButton>
              </div>
            </>
          ) : (
            <div className="space-y-3 text-center">
              <p className="text-sm text-[#62626C]">Giao dịch này đã được cổng xử lý.</p>
              <ActionLink to={wp.topupResult(referenceCode)} variant="primary" icon="arrow_forward">
                Xem kết quả
              </ActionLink>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
