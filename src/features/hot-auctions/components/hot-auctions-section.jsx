import { Link } from 'react-router';

import { Spinner } from '@/components/ui/spinner/spinner';

import { useHotAuctions } from '@/features/hot-auctions/api/get-hot-auctions';

export const RankBadge = ({ rank }) => (
  <span
    aria-label={`Hạng ${rank}`}
    className="absolute right-3 top-3 z-10 inline-flex items-center gap-0.5 rounded-full bg-[#FE6807] px-2 py-0.5 text-xs font-bold text-white shadow"
  >
    <span aria-hidden="true" className="material-symbols-outlined text-[14px]">
      local_fire_department
    </span>
    #{rank}
  </span>
);

/**
 * Mục "Phiên hot": phiên đang diễn ra được xếp theo độ sôi động, độ rẻ so với giá chốt cùng danh mục
 * và thời gian sắp kết thúc. `categoryId` trống = xếp chung toàn sàn.
 * `renderCard(auction)` do tầng app truyền vào (feature không import thẻ phiên của feature khác).
 */
export const HotAuctionsSection = ({
  categoryId,
  limit,
  title = 'Phiên hot',
  description = 'Các phiên đang sôi động, giá tốt và sắp kết thúc.',
  action,
  hideWhenEmpty = false,
  renderCard,
}) => {
  const query = useHotAuctions({ categoryId, limit });
  const items = query.data || [];

  if (hideWhenEmpty && !query.isLoading && items.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="hot-auctions-title" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="hot-auctions-title"
            className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#09080E]"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
              local_fire_department
            </span>
            {title}
          </h2>
          {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
        </div>
        {action}
      </div>

      {query.isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Spinner size="lg" />
        </div>
      ) : query.isError ? (
        <div className="rounded-md border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          Chưa tải được danh sách phiên hot.
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-md border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          Hiện chưa có phiên nào đang diễn ra.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((auction) => (
            <div key={auction.auctionId}>{renderCard(auction)}</div>
          ))}
        </div>
      )}
    </section>
  );
};

export const HotAuctionsLink = ({ to, children }) => (
  <Link to={to} className="text-sm font-semibold text-[#FE6807] hover:underline">
    {children}
  </Link>
);
