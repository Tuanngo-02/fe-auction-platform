import { Link } from 'react-router';

import { paths } from '@/config/paths';
import { formatCurrency, formatDateTime } from '@/utils/format';

const STATUS_META = {
  SCHEDULED: { label: 'Chuẩn bị diễn ra', className: 'bg-amber-100 text-amber-800' },
  ACTIVE: { label: 'Đang diễn ra', className: 'bg-green-100 text-green-800' },
  PAUSED: { label: 'Tạm dừng', className: 'bg-slate-200 text-slate-700' },
  FINISHED: { label: 'Đã kết thúc', className: 'bg-slate-100 text-slate-600' },
  CANCELLED: { label: 'Đã hủy', className: 'bg-red-100 text-red-700' },
};

export const AuctionCard = ({ auction, renderFavoriteButton }) => {
  const auctionId = auction.auctionId ?? auction.id;
  const title = auction.productTitle ?? auction.title ?? `Phiên #${auctionId}`;
  const endTime = auction.endAt ?? auction.endTime;
  const statusInfo = STATUS_META[auction.status] || {
    label: auction.status || 'Không xác định',
    className: 'bg-slate-100 text-slate-700',
  };

  return (
    <Link
      to={paths.auction.getHref(auctionId)}
      className="group overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="relative aspect-[4/3] bg-slate-100">
        {auction.imageUrl ? (
          <img
            src={auction.imageUrl}
            alt={title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
            Chưa có hình ảnh
          </div>
        )}
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusInfo.className}`}
        >
          {statusInfo.label}
        </span>
        {renderFavoriteButton?.(auction)}
      </div>
      <div className="space-y-1 p-4">
        {auction.categoryName && (
          <p className="text-xs font-medium text-slate-500">{auction.categoryName}</p>
        )}
        <h3 className="line-clamp-2 font-semibold group-hover:text-brand-600">{title}</h3>
        <p className="text-lg font-bold text-brand-600">
          {formatCurrency(auction.currentPrice ?? auction.startingPrice)}
        </p>
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Kết thúc: {formatDateTime(endTime)}</span>
          {typeof auction.bidCount === 'number' && <span>{auction.bidCount} lượt giá</span>}
        </div>
      </div>
    </Link>
  );
};
