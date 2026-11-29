import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import { AuctionProductCard } from '@/components/auction/auction-product-card';
import { paths } from '@/config/paths';
import { useAdminAuction, useAdminAuctionBids } from '@/features/admin-auction/api/admin-auction';
import { BidTable } from '@/features/admin-auction/components/admin-auction-detail';
import { Card, QueryState, StatusBadge } from '@/features/admin-auction/components/admin-ui';
import { AuctionActions } from '@/features/admin-auction/components/auction-actions';
import { AUCTION_STATUS } from '@/features/admin-auction/utils/admin-auction-meta';
import { formatCurrency, formatDateTime } from '@/utils/format';

const REFRESH_MS = 5000;

const useCountdown = (endAt) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const diff = Math.max(0, new Date(endAt).getTime() - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { days, hours, minutes, seconds, ended: diff === 0 };
};

const Stat = ({ label, value, accent }) => (
  <div className="rounded-2xl border border-[#E5E5E9] bg-white p-5 shadow-xs">
    <p className="text-xs font-bold uppercase tracking-wider text-[#62626C]">{label}</p>
    <p className={`mt-2 text-2xl font-bold ${accent ? 'text-[#FE6807]' : 'text-[#09080E]'}`}>
      {value}
    </p>
  </div>
);

export const AdminAuctionLive = ({ auctionId }) => {
  const auctionQuery = useAdminAuction(auctionId, { refetchInterval: REFRESH_MS });
  const bidsQuery = useAdminAuctionBids(auctionId, { size: 20 }, { refetchInterval: REFRESH_MS });
  const a = auctionQuery.data;
  const countdown = useCountdown(a?.endAt);
  const summary = bidsQuery.data?.summary;

  return (
    <QueryState query={auctionQuery}>
      {a && (
        <div className="space-y-6">
          <nav className="flex items-center gap-1 text-xs font-medium text-[#62626C]">
            <Link
              to={paths.adminPortal.auctionAuction.getHref(a.auctionId)}
              className="hover:text-[#FE6807]"
            >
              #AUC-{a.auctionId}
            </Link>
            <span aria-hidden="true" className="material-symbols-outlined text-sm">
              chevron_right
            </span>
            <span className="text-[#09080E]">Giám sát trực tiếp</span>
          </nav>
          <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-6 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold">Giám sát phiên #AUC-{a.auctionId}</h1>
                <StatusBadge map={AUCTION_STATUS} value={a.status} />
                <span className="inline-flex items-center gap-1 text-xs text-[#62626C]">
                  <span aria-hidden="true" className="material-symbols-outlined text-base">
                    sync
                  </span>
                  Tự làm mới mỗi 5 giây
                </span>
              </div>
              <p className="mt-1 text-sm text-[#62626C]">
                {a.product?.productName || a.product?.productInformation}
              </p>
            </div>
            <AuctionActions auction={a} compact />
          </div>

          {a.status === 'PAUSED' && (
            <div className="rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] p-4 text-sm font-semibold text-[#6D28D9]">
              Phiên đang tạm dừng — người tham gia không thể đặt giá.
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat
              label="Giá hiện tại"
              value={formatCurrency(summary?.currentPrice ?? a.currentPrice)}
              accent
            />
            <Stat label="Lượt đặt giá" value={summary?.bidCount ?? a.bidCount} />
            <Stat label="Người tham gia" value={summary?.bidderCount ?? a.bidderCount} />
            <Stat
              label="Thời gian còn lại"
              value={
                countdown.ended
                  ? 'Đã hết giờ'
                  : `${countdown.days}n ${countdown.hours}g ${countdown.minutes}p ${countdown.seconds}s`
              }
            />
          </div>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
            <Card title="Diễn biến đặt giá" className="lg:col-span-2">
              <BidTable bids={bidsQuery.data?.items || []} />
            </Card>
            <div className="space-y-6">
              <AuctionProductCard product={a.product} seller={a.seller} />
              <Card title="Cảnh báo liên quan">
                {(a.fraudAlerts || []).length === 0 ? (
                  <p className="text-sm text-[#62626C]">Không có cảnh báo.</p>
                ) : (
                  <ul className="space-y-2">
                    {a.fraudAlerts.map((f) => (
                      <li
                        key={f.alertId}
                        className="rounded-lg bg-[#FEF2F2] p-3 text-xs text-[#7F1D1D]"
                      >
                        {f.abnormalBehavior}
                        <p className="mt-1 text-[#B91C1C]/70">{formatDateTime(f.createdAt)}</p>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-3 text-xs text-[#62626C]">
                  Kết thúc dự kiến: {formatDateTime(a.endAt)}
                </p>
              </Card>
            </div>
          </div>
        </div>
      )}
    </QueryState>
  );
};
