import { useState } from 'react';
import { Link } from 'react-router';

import { Head } from '@/components/seo/head';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useParticipatedAuctions } from '@/features/bidding/api/bidding-api';
import { CancelRegistrationModal } from '@/features/bidding/components/cancel-registration-modal';
import { cn } from '@/utils/cn';

const TABS = [
  { value: '', label: 'Tất cả' },
  { value: 'ELIGIBLE', label: 'Đủ điều kiện (Đã cọc)' },
  { value: 'PENDING_DEPOSIT', label: 'Chờ đặt cọc' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

const ParticipatedAuctionsRoute = () => {
  const [status, setStatus] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const query = useParticipatedAuctions({ status, page: 0, size: 50 });

  const items = query.data?.items || [];

  return (
    <div className="space-y-6">
      <Head title="Các phiên đã tham gia" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#09080E]">Các phiên đã tham gia</h1>
          <p className="mt-1 text-sm text-[#62626C]">
            Theo dõi trạng thái đăng ký, tiền cọc và truy cập nhanh vào phòng đấu giá.
          </p>
        </div>
        <Link
          to={paths.auctions.getHref()}
          className="rounded-lg bg-[#09080E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1A1A24]"
        >
          Khám phá thêm phiên
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.value || 'ALL'}
            type="button"
            onClick={() => setStatus(t.value)}
            className={cn(
              'rounded-lg px-4 py-2 text-sm font-semibold transition-colors',
              status === t.value
                ? 'bg-[#09080E] text-white'
                : 'border border-[#E5E5E9] bg-white text-[#62626C] hover:bg-[#F7F7F5]',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {query.isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Spinner size="lg" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E5E5E9] bg-white p-10 text-center text-sm text-[#62626C]">
          Bạn chưa đăng ký tham gia phiên đấu giá nào.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E5E5E9] bg-[#F7F7F5] text-xs uppercase text-[#62626C]">
              <tr>
                <th className="px-4 py-3">Phiên</th>
                <th className="px-4 py-3">Trạng thái phiên</th>
                <th className="px-4 py-3">Trạng thái cọc</th>
                <th className="px-4 py-3">Điều kiện</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E9]">
              {items.map((item) => {
                const canCancel =
                  item.eligibilityStatus !== 'CANCELLED' &&
                  item.auctionStatus !== 'FINISHED' &&
                  item.auctionStatus !== 'CANCELLED';
                return (
                  <tr key={item.auctionId} className="hover:bg-[#FAFAF8]">
                    <td className="px-4 py-3 font-semibold text-[#09080E]">
                      <Link
                        to={paths.auction.getHref(item.auctionId)}
                        className="hover:text-[#FE6807]"
                      >
                        #AUC-{item.auctionId} · {item.productTitle || 'Sản phẩm đấu giá'}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold">{item.auctionStatus}</td>
                    <td className="px-4 py-3 font-mono text-xs">{item.depositStatus}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                          item.eligibilityStatus === 'ELIGIBLE'
                            ? 'bg-[#DCFCE7] text-[#166534]'
                            : item.eligibilityStatus === 'PENDING_DEPOSIT'
                              ? 'bg-[#FEF9C3] text-[#854D0E]'
                              : 'bg-slate-100 text-slate-600',
                        )}
                      >
                        {item.eligibilityStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {item.eligibilityStatus === 'ELIGIBLE' &&
                          item.auctionStatus === 'ACTIVE' && (
                            <Link
                              to={paths.auctionLive.getHref(item.auctionId)}
                              className="rounded-lg bg-[#FE6807] px-3 py-1.5 text-xs font-bold text-[#09080E]"
                            >
                              Vào phòng đấu giá
                            </Link>
                          )}
                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => setCancelTarget(item)}
                            className="rounded-lg border border-[#FECACA] px-3 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
                          >
                            Hủy đăng ký
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <CancelRegistrationModal
        auctionId={cancelTarget?.auctionId}
        productTitle={cancelTarget?.productTitle}
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onCancelled={() => setCancelTarget(null)}
      />
    </div>
  );
};

export default ParticipatedAuctionsRoute;
