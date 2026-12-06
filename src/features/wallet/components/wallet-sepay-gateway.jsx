import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

import { formatCurrency, formatDateTime } from '@/utils/format';

import { useSimulateSepay, useTopup } from '../api/wallet';
import { useWalletPaths } from '../utils/wallet-meta';

import {
  ActionButton,
  ActionLink,
  Card,
  ErrorBlock,
  LoadingBlock,
  TopupStepper,
} from './wallet-ui';

const POLL_MS = 4000;

const CopyRow = ({ label, value, display, mono, highlight }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#E5E5E9] py-3 last:border-b-0">
      <div className="min-w-0">
        <p className="text-xs text-[#62626C]">{label}</p>
        <p
          className={
            highlight
              ? 'truncate font-mono text-lg font-extrabold tracking-wider text-[#AD4300]'
              : `truncate font-semibold text-[#09080E] ${mono ? 'font-mono' : ''}`
          }
        >
          {display ?? value}
        </p>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={`Sao chép ${label.toLowerCase()}`}
        className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-[#E5E5E9] px-3 text-xs font-semibold text-[#09080E] hover:bg-[#F7F7F5]"
      >
        <span className="material-symbols-outlined text-[16px]">
          {copied ? 'check' : 'content_copy'}
        </span>
        {copied ? 'Đã chép' : 'Sao chép'}
      </button>
    </div>
  );
};

/**
 * Trang thanh toán chuyển khoản qua SePay: hiển thị QR VietQR + thông tin tài khoản nhận và nội dung chuyển khoản
 * (mã NAP...). Số dư chỉ được cộng khi backend nhận webhook từ SePay; trang tự kiểm tra trạng thái mỗi vài giây và
 * chuyển sang trang kết quả khi giao dịch không còn chờ.
 */
export const WalletSepayGateway = ({ referenceCode }) => {
  const wp = useWalletPaths();
  const navigate = useNavigate();
  const topup = useTopup(referenceCode, {
    refetchInterval: (query) =>
      query.state.data?.transaction?.status === 'PENDING' ? POLL_MS : false,
    refetchIntervalInBackground: true,
  });
  const status = topup.data?.transaction?.status;
  const simulate = useSimulateSepay();

  useEffect(() => {
    if (status && status !== 'PENDING') {
      navigate(wp.topupResult(referenceCode), { replace: true });
    }
  }, [status, navigate, wp, referenceCode]);

  if (topup.isLoading) return <LoadingBlock label="Đang tạo thông tin chuyển khoản..." />;
  if (topup.isError || !topup.data) {
    return <ErrorBlock message="Không tìm thấy giao dịch nạp tiền." />;
  }
  const tx = topup.data.transaction;
  const info = topup.data.paymentInfo;
  if (!info) {
    return (
      <div className="mx-auto w-full max-w-[720px] py-2">
        <ErrorBlock message="Giao dịch này không còn chờ thanh toán." />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[960px] space-y-6 py-2">
      <TopupStepper current={2} />
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#09080E] px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#FE6807]">account_balance</span>
            <span className="font-bold">{topup.data.gatewayName}</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 px-2.5 py-0.5 text-[11px] font-semibold">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#FE6807]" />
            Đang chờ chuyển khoản
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
          <div className="flex flex-col items-center gap-3 rounded-xl border border-[#E5E5E9] bg-[#FAFAF9] p-4">
            <p className="text-sm font-bold text-[#09080E]">Quét mã QR bằng ứng dụng ngân hàng</p>
            <img
              src={info.qrUrl}
              alt={`Mã QR chuyển khoản ${formatCurrency(info.amount)} với nội dung ${info.transferContent}`}
              className="aspect-square w-full max-w-[280px] rounded-lg bg-white object-contain"
            />
            <p className="text-center text-xs text-[#62626C]">
              QR đã gồm sẵn số tiền và nội dung chuyển khoản.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#62626C]">
                Số tiền cần chuyển
              </p>
              <p className="mt-1 text-3xl font-extrabold text-[#09080E]">
                {formatCurrency(info.amount)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E5E9] px-4">
              <CopyRow label="Ngân hàng" value={info.bankName} />
              <CopyRow label="Số tài khoản" value={info.accountNumber} mono />
              <CopyRow label="Chủ tài khoản" value={info.accountName} />
              <CopyRow label="Số tiền" value={info.amount} display={formatCurrency(info.amount)} />
              <CopyRow label="Nội dung chuyển khoản" value={info.transferContent} highlight />
            </div>
            <p className="flex gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#854D0E]">
              <span className="material-symbols-outlined text-[18px]">warning</span>
              <span>
                Ghi đúng nội dung <strong>{info.transferContent}</strong> để hệ thống tự cộng tiền.
                Mỗi mã chỉ dùng cho một lần chuyển; số tiền được cộng là số tiền thực nhận.
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 border-t border-[#E5E5E9] px-6 py-4 text-sm text-[#62626C] sm:flex-row sm:justify-between">
          <span>
            Mã giao dịch{' '}
            <span className="font-mono font-semibold text-[#09080E]">{tx.referenceCode}</span>
            {' · '}tạo lúc {formatDateTime(tx.createdAt)}
          </span>
          <span className="inline-flex items-center gap-1.5" role="status" aria-live="polite">
            <span className="material-symbols-outlined animate-spin text-[18px] text-[#FE6807]">
              progress_activity
            </span>
            Tự động cập nhật khi nhận được tiền
          </span>
        </div>

        {info.simulatorEnabled && (
          <div className="flex flex-col gap-3 border-t border-dashed border-[#FE6807]/40 bg-[#FFFBF5] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm">
              <p className="font-bold text-[#AD4300]">Môi trường test</p>
              <p className="text-xs text-[#62626C]">
                Giả lập SePay báo đã nhận đủ {formatCurrency(info.amount)}, không chuyển tiền thật.
                Nút này không có ở môi trường chạy thật.
              </p>
              {simulate.isError && (
                <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                  Không giả lập được giao dịch, vui lòng thử lại.
                </p>
              )}
            </div>
            <ActionButton
              icon="science"
              loading={simulate.isPending}
              disabled={simulate.isPending}
              onClick={() => simulate.mutate(referenceCode)}
            >
              Giả lập: đã chuyển khoản
            </ActionButton>
          </div>
        )}
      </Card>

      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        <ActionLink to={wp.topupResult(referenceCode)} icon="receipt_long">
          Xem trạng thái giao dịch
        </ActionLink>
        <ActionLink to={wp.wallet} icon="account_balance_wallet">
          Về ví của tôi
        </ActionLink>
      </div>
    </div>
  );
};
