import { useState } from 'react';
import { Link } from 'react-router';

import { Head } from '@/components/seo/head';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useParticipatedAuctions } from '@/features/bidding/api/bidding-api';
import { CancelRegistrationModal } from '@/features/bidding/components/cancel-registration-modal';
import {
  ParticipationThumbnail,
  StatusBadge,
} from '@/features/bidding/components/participation-parts';
import {
  auctionStatusMeta,
  canCancelRegistration,
  canEnterLiveRoom,
  depositStatusMeta,
  eligibilityStatusMeta,
  mustComplainToStop,
} from '@/features/bidding/utils/participation-meta';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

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
        <div className="overflow-x-auto rounded-xl border border-[#E5E5E9] bg-white shadow-xs">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-[#E5E5E9] bg-[#F7F7F5] text-xs uppercase text-[#62626C]">
              <tr className="whitespace-nowrap">
                <th className="px-4 py-3">Phiên</th>
                <th className="px-4 py-3">Trạng thái phiên</th>
                <th className="px-4 py-3">Tiền cọc</th>
                <th className="px-4 py-3">Điều kiện</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E9]">
              {items.map((item) => {
                return (
                  <tr key={item.auctionId} className="hover:bg-[#FAFAF8]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <ParticipationThumbnail src={item.imageUrl} className="h-14 w-14" />
                        <div className="min-w-0">
                          <Link
                            to={paths.auction.getHref(item.auctionId)}
                            className="line-clamp-2 font-semibold text-[#09080E] hover:text-[#FE6807]"
                          >
                            {item.productTitle || 'Sản phẩm đấu giá'}
                          </Link>
                          <p className="mt-0.5 text-xs text-[#62626C]">
                            #AUC-{item.auctionId} · Kết thúc: {formatDateTime(item.endAt)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge meta={auctionStatusMeta(item.auctionStatus)} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge meta={depositStatusMeta(item.depositStatus)} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge meta={eligibilityStatusMeta(item.eligibilityStatus)} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2 whitespace-nowrap">
                        {canEnterLiveRoom(item) && (
                          <Link
                            to={paths.auctionLive.getHref(item.auctionId)}
                            className="rounded-lg bg-[#FE6807] px-3 py-1.5 text-xs font-bold text-[#09080E]"
                          >
                            Vào phòng đấu giá
                          </Link>
                        )}
                        {canCancelRegistration(item) && (
                          <button
                            type="button"
                            onClick={() => setCancelTarget(item)}
                            className="rounded-lg border border-[#FECACA] px-3 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
                          >
                            Hủy đăng ký
                          </button>
                        )}
                        {mustComplainToStop(item) && (
                          <Link
                            to={paths.app.complaintNew.getHref({ auctionId: item.auctionId })}
                            title="Đã đặt cọc nên không tự hủy được. Gửi khiếu nại nếu muốn ngừng tham gia."
                            className="rounded-lg border border-[#E5E5E9] px-3 py-1.5 text-xs font-semibold text-[#62626C] hover:bg-[#F7F7F5]"
                          >
                            Gửi khiếu nại
                          </Link>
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
