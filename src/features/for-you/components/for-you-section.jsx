import { useNavigate } from 'react-router';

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

/** Giá trị `?ref=` gắn vào link chi tiết phiên để BE đo tỉ lệ bấm (thẻ thường / thẻ khám phá). */
const forYouRef = (auction) =>
  auction?.reason === 'EXPLORE' ? 'foryou_explore' : 'foryou_personal';

/** Thêm `ref` vào một href nội bộ, giữ các tham số sẵn có. */
const withRef = (href, ref) => {
  const url = new URL(href, window.location.origin);
  url.searchParams.set('ref', ref);
  return `${url.pathname}${url.search}${url.hash}`;
};

/**
 * Mục gợi ý cá nhân ở trang chủ cho người đã đăng nhập (khách dùng "Phiên hot").
 * `renderCard(auction)` do tầng app truyền vào (feature không import thẻ phiên của feature khác).
 * Thẻ khám phá (reason = EXPLORE) có nhãn "Khám phá · vì bạn quan tâm {exploreFrom}".
 * Bấm vào thẻ thì mở trang chi tiết kèm `?ref=foryou_personal | foryou_explore`.
 */
export const ForYouSection = ({ limit, action, renderCard }) => {
  const navigate = useNavigate();
  const query = useForYou({ limit });
  const source = query.data?.source || 'POPULAR';
  const items = query.data?.items || [];
  const meta = FOR_YOU_TITLES[source] || FOR_YOU_TITLES.POPULAR;

  // Bắt click trên link bên trong thẻ (thẻ do tầng app vẽ) để gắn ref; giữ nguyên Ctrl/Cmd/chuột giữa.
  const handleClickCapture = (event, auction) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target.closest?.('a[href]');
    if (!anchor || anchor.target === '_blank') return;
    const href = anchor.getAttribute('href');
    if (!href || !href.startsWith('/')) return;
    event.preventDefault();
    navigate(withRef(href, forYouRef(auction)));
  };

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
            <div
              key={auction.auctionId}
              className="flex flex-col gap-2"
              data-reason={auction.reason || 'PERSONAL'}
              onClickCapture={(event) => handleClickCapture(event, auction)}
            >
              {auction.reason === 'EXPLORE' && (
                <span className="inline-flex w-fit items-center gap-1 rounded-full border border-[#FE6807]/30 bg-[#FFF1E8] px-2.5 py-1 text-xs font-semibold text-[#C2410C]">
                  <span aria-hidden="true" className="material-symbols-outlined text-[14px]">
                    explore
                  </span>
                  Khám phá
                  {auction.exploreFrom ? ` · vì bạn quan tâm ${auction.exploreFrom}` : ''}
                </span>
              )}
              {renderCard(auction)}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
