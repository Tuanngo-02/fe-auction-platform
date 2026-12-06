import { Spinner } from '@/components/ui/spinner/spinner';

import { useForYou } from '@/features/for-you/api/get-for-you';

/** Tiêu đề theo nguồn gợi ý BE trả về. */
const FOR_YOU_TITLES = {
  HISTORY: {
    title: 'Dành cho bạn',
    description: 'Gợi ý dựa trên những phiên bạn đã xem, theo dõi và đặt giá gần đây.',
    icon: 'auto_awesome',
  },
  INTERESTS: {
    title: 'Có thể bạn quan tâm',
    description: 'Gợi ý theo sở thích bạn đã chọn.',
    icon: 'interests',
  },
  POPULAR: {
    title: 'Phiên hot',
    description: 'Các phiên đang sôi động, giá tốt và sắp kết thúc.',
    icon: 'local_fire_department',
  },
};

/**
 * Mục gợi ý cá nhân ở trang chủ cho người đã đăng nhập (khách dùng "Phiên hot").
 * `renderCard(auction)` do tầng app truyền vào (feature không import thẻ phiên của feature khác).
 */
export const ForYouSection = ({ limit, action, renderCard }) => {
  const query = useForYou({ limit });
  const source = query.data?.source || 'POPULAR';
  const items = query.data?.items || [];
  const meta = FOR_YOU_TITLES[source] || FOR_YOU_TITLES.POPULAR;

  // Chưa biết nguồn thì chưa hiện tiêu đề (tránh "Phiên hot" nháy rồi đổi thành "Dành cho bạn").
  if (query.isLoading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <section aria-labelledby="for-you-title" className="space-y-4" data-source={source}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="for-you-title"
            className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#09080E]"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
              {meta.icon}
            </span>
            {meta.title}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{meta.description}</p>
        </div>
        {action}
      </div>

      {query.isError ? (
        <div className="rounded-md border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          Chưa tải được gợi ý.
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
