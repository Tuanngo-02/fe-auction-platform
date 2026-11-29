import { getStatsAuctionStatusMeta } from '@/features/seller-statistics/components/statistics-utils';
import { cn } from '@/utils/cn';

export const AuctionStatusBreakdown = ({ items = [] }) => {
  const total = items.reduce((sum, item) => sum + (Number(item.count) || 0), 0);

  return (
    <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
      <div className="mb-4 flex items-center justify-between border-b border-[#F0F0F2] pb-3.5">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="material-symbols-outlined text-xl text-[#FE6807]">
            donut_large
          </span>
          <h2 className="text-base font-bold text-[#09080E]">Phân bố phiên theo trạng thái</h2>
        </div>
        <span className="text-xs font-semibold text-[#62626C]">{total} phiên</span>
      </div>

      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-[#62626C]">Chưa có dữ liệu phiên đấu giá.</p>
      ) : (
        <ul className="space-y-3.5">
          {items.map((item) => {
            const count = Number(item.count) || 0;
            const percent = total > 0 ? Math.round((count / total) * 100) : 0;
            const meta = getStatsAuctionStatusMeta(item.status);

            return (
              <li key={item.status} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={cn(
                      'inline-flex items-center rounded-md px-2 py-0.5 font-semibold',
                      meta.badgeClass,
                    )}
                  >
                    {meta.label}
                  </span>
                  <span className="font-semibold text-[#09080E]">
                    {count} phiên{' '}
                    <span className="font-normal text-[#62626C]">({percent}%)</span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#F0F0F2]">
                  <div
                    className={cn('h-full rounded-full transition-all duration-300', meta.barColor)}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
