import { useEffect, useState } from 'react';

import { AuctionProductCard } from '@/components/auction/auction-product-card';
import { Head } from '@/components/seo/head';
import { Spinner } from '@/components/ui/spinner/spinner';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

import { useAuction } from '../api/get-auction';

import { AuctionDepositBox } from './auction-deposit-box';

const STATUS = {
  SCHEDULED: { label: 'Sắp diễn ra', className: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]' },
  ACTIVE: { label: 'Đang diễn ra', className: 'border-[#FE6807]/30 bg-[#FFF1E8] text-[#AD4300]' },
  PAUSED: { label: 'Tạm dừng', className: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9]' },
  FINISHED: { label: 'Đã kết thúc', className: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]' },
  CANCELLED: { label: 'Đã hủy', className: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]' },
};

const countdown = (target, now) => {
  const diff = Math.max(0, new Date(target).getTime() - now);
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${d ? `${d}n ` : ''}${h}g ${m}p ${s}s`;
};

const Stat = ({ label, children, accent }) => (
  <div className="rounded-xl border border-[#E5E5E9] bg-white p-4">
    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#62626C]">{label}</p>
    <p className={cn('mt-1 text-xl font-extrabold', accent ? 'text-[#FE6807]' : 'text-[#09080E]')}>
      {children}
    </p>
  </div>
);

export const AuctionView = ({ auctionId }) => {
  const auction = useAuction({ auctionId, queryConfig: { refetchInterval: 5000 } });
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (auction.isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const a = auction.data?.data ?? auction.data;
  if (auction.isError || !a?.auctionId) {
    return <p className="py-12 text-center text-slate-500">Không tìm thấy phiên đấu giá.</p>;
  }

  const status = STATUS[a.status] || {
    label: a.status,
    className: 'border-[#E5E5E9] bg-[#F4F4F2]',
  };
  const product = a.product || {};
  const upcoming = a.status === 'SCHEDULED';
  const running = a.status === 'ACTIVE';

  return (
    <>
      <Head title={product.productName || `Phiên #AUC-${a.auctionId}`} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <AuctionProductCard className="lg:col-span-5" product={product} seller={product.seller} />
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-[#09080E]">Phiên #AUC-{a.auctionId}</h1>
            <span
              className={cn(
                'rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase',
                status.className,
              )}
            >
              {status.label}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Stat label={a.status === 'FINISHED' ? 'Giá cuối cùng' : 'Giá hiện tại'} accent>
              {formatCurrency(a.currentPrice ?? a.startingPrice)}
            </Stat>
            <Stat label={upcoming ? 'Bắt đầu sau' : running ? 'Thời gian còn lại' : 'Kết thúc lúc'}>
              {upcoming
                ? countdown(a.startAt, now)
                : running
                  ? countdown(a.endAt, now)
                  : formatDateTime(a.endAt)}
            </Stat>
            <Stat label="Giá khởi điểm">{formatCurrency(a.startingPrice)}</Stat>
            <Stat label="Bước giá tối thiểu">{formatCurrency(a.bidIncrement)}</Stat>
            <Stat label="Lượt đặt giá">{a.bidCount ?? 0}</Stat>
            <Stat label="Người tham gia">{a.bidderCount ?? 0}</Stat>
          </div>
          <div className="space-y-1 rounded-xl border border-[#E5E5E9] bg-[#FAFAF8] p-4 text-sm text-[#3A3A44]">
            <p>
              Mở phiên: <strong>{formatDateTime(a.startAt)}</strong> · Kết thúc dự kiến:{' '}
              <strong>{formatDateTime(a.endAt)}</strong>
            </p>
            <p>Hình thức: Đấu giá Anh (giá tăng dần)</p>
            {a.hasReservePrice && (
              <p className="text-xs text-[#854D0E]">
                Phiên có giá bảo lưu (được ẩn) — chỉ chốt bán khi giá cao nhất đạt mức này.
              </p>
            )}
          </div>
          <AuctionDepositBox auctionId={a.auctionId} auctionStatus={a.status} />
          {/* TODO: form đặt giá (feature "bids") – ghép ở tầng app */}
        </div>
      </div>
    </>
  );
};
