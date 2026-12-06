import { useAlsoInterested } from '@/features/also-interested/api/get-also-interested';

/**
 * Mục "Người xem phiên này cũng quan tâm" ở trang chi tiết phiên (CF item-based).
 * Chỉ hiện khi BE trả `available = true` (đủ người quan tâm và đủ phiên gợi ý); còn lại ẩn hẳn.
 * `renderCard(auction)` do tầng app truyền vào (feature không import thẻ phiên của feature khác).
 */
export const AlsoInterestedSection = ({ auctionId, limit = 4, className, renderCard }) => {
  const query = useAlsoInterested({ auctionId, limit });
  const data = query.data;

  if (query.isLoading || query.isError || !data?.available || data.items.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="also-interested-title" className={className ?? 'mt-12 space-y-4'}>
      <div>
        <h2
          id="also-interested-title"
          className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#09080E]"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
            group
          </span>
          Người xem phiên này cũng quan tâm
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Dựa trên {data.interestedUsers} người đã quan tâm phiên này.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {data.items.map((auction) => (
          <div key={auction.auctionId}>{renderCard(auction)}</div>
        ))}
      </div>
    </section>
  );
};
