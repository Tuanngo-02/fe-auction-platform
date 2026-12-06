import { useSearchParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { AuctionCard } from '@/features/auctions/components/auction-card';
import { RelatedCategoriesLine } from '@/features/category-related/components/related-categories-line';
import {
  HotAuctionsSection,
  RankBadge,
} from '@/features/hot-auctions/components/hot-auctions-section';
import { useCategories } from '@/features/seller-products/api/get-categories';
import { cn } from '@/utils/cn';

/** Trang "Phiên hot" theo danh mục: /auctions/hot?categoryId={id}. */
const HotAuctionsRoute = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryId = searchParams.get('categoryId') || '';
  const categories = useCategories();
  const list = categories.data || [];
  const current = list.find((c) => String(c.categoryId) === categoryId);

  const select = (id) => {
    const next = new URLSearchParams(searchParams);
    if (id) next.set('categoryId', id);
    else next.delete('categoryId');
    setSearchParams(next);
  };

  const chips = [{ categoryId: '', categoryName: 'Toàn sàn' }, ...list];

  return (
    <>
      <Head title="Phiên hot" />
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Danh mục">
          {chips.map((c) => {
            const id = c.categoryId === '' ? '' : String(c.categoryId);
            const active = id === categoryId;
            return (
              <button
                key={id || 'all'}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => select(id)}
                className={cn(
                  'rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors',
                  active
                    ? 'border-[#09080E] bg-[#09080E] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#FE6807]',
                )}
              >
                {c.categoryName}
              </button>
            );
          })}
        </div>
        <RelatedCategoriesLine categoryId={categoryId} onSelect={select} />
        <HotAuctionsSection
          categoryId={categoryId || undefined}
          title={current ? `Phiên hot · ${current.categoryName}` : 'Phiên hot toàn sàn'}
          renderCard={(auction) => (
            <AuctionCard
              auction={auction}
              renderFavoriteButton={(a) => <RankBadge rank={a.rank} />}
            />
          )}
        />
      </div>
    </>
  );
};

export default HotAuctionsRoute;
