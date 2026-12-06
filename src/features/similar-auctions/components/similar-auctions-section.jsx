import { useSimilarAuctions } from '@/features/similar-auctions/api/get-similar-auctions';

/**
 * Mục "Phiên tương tự" ở trang chi tiết phiên: phiên đang diễn ra có sản phẩm gần giống
 * (tên, thương hiệu, mô tả). Ẩn hẳn khi đang tải lỗi hoặc không có phiên nào để không làm rối trang.
 * `renderCard(auction)` do tầng app truyền vào (feature không import thẻ phiên của feature khác).
 */
export const SimilarAuctionsSection = ({
  auctionId,
  limit = 4,
  title = 'Phiên tương tự',
  description = 'Các phiên đang diễn ra có sản phẩm gần giống phiên bạn đang xem.',
  className,
  renderCard,
}) => {
  const query = useSimilarAuctions({ auctionId, limit });
  const items = query.data || [];

  if (query.isLoading || query.isError || items.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="similar-auctions-title" className={className ?? 'mt-12 space-y-4'}>
      <div>
        <h2
          id="similar-auctions-title"
          className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#09080E]"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
            auto_awesome
          </span>
          {title}
        </h2>
        {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((auction) => (
          <div key={auction.auctionId}>{renderCard(auction)}</div>
        ))}
      </div>
    </section>
  );
};
