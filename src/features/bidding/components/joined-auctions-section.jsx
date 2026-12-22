import { Link } from 'react-router';

import { paths } from '@/config/paths';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

import { useParticipatedAuctions } from '../api/bidding-api';
import {
  auctionStatusMeta,
  canEnterLiveRoom,
  eligibilityStatusMeta,
  pickJoinedAuctions,
} from '../utils/participation-meta';

import { ParticipationThumbnail, StatusBadge } from './participation-parts';

const actionOf = (item) => {
  if (canEnterLiveRoom(item)) {
    return {
      label: 'Vào phòng đấu giá',
      to: paths.auctionLive.getHref(item.auctionId),
      primary: true,
    };
  }
  return {
    label: item.eligibilityStatus === 'PENDING_DEPOSIT' ? 'Đặt cọc để tham gia' : 'Xem chi tiết',
    to: paths.auction.getHref(item.auctionId),
    primary: false,
  };
};

const JoinedAuctionCard = ({ item }) => {
  const action = actionOf(item);
  const title = item.productTitle || `Phiên #${item.auctionId}`;
  const scheduled = item.auctionStatus === 'SCHEDULED';

  return (
    <li className="flex gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <ParticipationThumbnail src={item.imageUrl} className="h-28 w-28" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge meta={auctionStatusMeta(item.auctionStatus)} />
          {item.eligibilityStatus !== 'ELIGIBLE' && (
            <StatusBadge meta={eligibilityStatusMeta(item.eligibilityStatus)} />
          )}
        </div>
        <Link
          to={paths.auction.getHref(item.auctionId)}
          className="line-clamp-2 text-sm font-semibold text-[#09080E] hover:text-brand-600"
        >
          {title}
        </Link>
        <p className="font-bold text-brand-600">{formatCurrency(item.currentPrice)}</p>
        <p className="text-xs text-slate-500">
          {scheduled
            ? `Bắt đầu: ${formatDateTime(item.startAt)}`
            : `Kết thúc: ${formatDateTime(item.endAt)}`}
        </p>
        <Link
          to={action.to}
          className={cn(
            'mt-1 inline-flex h-9 w-fit items-center whitespace-nowrap rounded-lg px-3 text-xs font-bold text-[#09080E]',
            action.primary
              ? 'bg-[#FE6807] hover:bg-[#e05600]'
              : 'border border-[#E5E5E9] hover:bg-[#F7F7F5]',
          )}
        >
          {action.label}
        </Link>
      </div>
    </li>
  );
};

/** Mục "Phiên bạn đang tham gia" ở trang chủ; không có phiên nào (hoặc lỗi tải) thì không chiếm chỗ. */
export const JoinedAuctionsSection = ({ limit = 3 }) => {
  const query = useParticipatedAuctions({ page: 0, size: 100 });
  const joined = pickJoinedAuctions(query.data?.items);

  if (joined.length === 0) return null;

  return (
    <section aria-labelledby="joined-auctions-title" className="mb-12 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="joined-auctions-title"
            className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#09080E]"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
              gavel
            </span>
            Phiên bạn đang tham gia
          </h2>
          <p className="mt-1 text-sm text-slate-600">Các phiên bạn đã đăng ký và chưa kết thúc.</p>
        </div>
        <Link
          to={paths.app.bidding.participated.getHref()}
          className="text-sm font-semibold text-brand-600 hover:underline"
        >
          Xem tất cả →
        </Link>
      </div>
      <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {joined.slice(0, limit).map((item) => (
          <JoinedAuctionCard key={item.auctionId} item={item} />
        ))}
      </ul>
    </section>
  );
};
