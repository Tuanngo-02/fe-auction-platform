import { useMemo, useState } from 'react';
import { Link } from 'react-router';

import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useUser } from '@/lib/auth';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

import { useRemoveFromWatchlist, useWatchlist } from '../api/watchlist-api';

const STATUS_BADGE = {
  ACTIVE: {
    label: 'ĐANG ĐẤU GIÁ TRỰC TIẾP',
    pulse: true,
    className: 'bg-[#FE6807] text-[#09080E]',
  },
  SCHEDULED: {
    label: 'SẮP DIỄN RA',
    className: 'bg-[#FEF3C7] text-[#854D0E] border border-[#854D0E]/20',
  },
  FINISHED: {
    label: 'ĐÃ KẾT THÚC',
    className: 'bg-[#F4F4F2] text-[#62626C] border border-[#E5E5E9]',
  },
  CANCELLED: {
    label: 'ĐÃ HỦY',
    className: 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]',
  },
};

export const WatchlistList = () => {
  const user = useUser();
  const watchlistQuery = useWatchlist({ enabled: Boolean(user.data) });
  const removeMutation = useRemoveFromWatchlist();

  const [statusTab, setStatusTab] = useState('ALL');
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('ENDING_SOON');
  const [cleaning, setCleaning] = useState(false);

  const items = useMemo(
    () => (Array.isArray(watchlistQuery.data) ? watchlistQuery.data : []),
    [watchlistQuery.data],
  );

  const counts = useMemo(() => {
    const active = items.filter((i) => i.status === 'ACTIVE').length;
    const scheduled = items.filter((i) => i.status === 'SCHEDULED').length;
    const finished = items.filter((i) => i.status === 'FINISHED' || i.status === 'ENDED').length;
    return { all: items.length, active, scheduled, finished };
  }, [items]);

  const categories = useMemo(
    () => [...new Set(items.map((i) => i.categoryName).filter(Boolean))],
    [items],
  );

  const filteredItems = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return items
      .filter((item) => {
        if (statusTab === 'ACTIVE' && item.status !== 'ACTIVE') return false;
        if (statusTab === 'SCHEDULED' && item.status !== 'SCHEDULED') return false;
        if (statusTab === 'FINISHED' && item.status !== 'FINISHED' && item.status !== 'ENDED') {
          return false;
        }
        if (category && item.categoryName !== category) return false;
        if (kw && !(item.productTitle || '').toLowerCase().includes(kw)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'PRICE_DESC') {
          return (
            Number(b.currentPrice ?? b.startingPrice ?? 0) -
            Number(a.currentPrice ?? a.startingPrice ?? 0)
          );
        }
        if (sortBy === 'PRICE_ASC') {
          return (
            Number(a.currentPrice ?? a.startingPrice ?? 0) -
            Number(b.currentPrice ?? b.startingPrice ?? 0)
          );
        }
        return new Date(a.endAt || 0).getTime() - new Date(b.endAt || 0).getTime();
      });
  }, [items, statusTab, category, keyword, sortBy]);

  const handleCleanupFinished = async () => {
    const finishedItems = items.filter((i) => i.status === 'FINISHED' || i.status === 'ENDED');
    if (!finishedItems.length) return;
    setCleaning(true);
    try {
      await Promise.all(finishedItems.map((i) => removeMutation.mutateAsync(i.auctionId)));
    } finally {
      setCleaning(false);
    }
  };

  if (watchlistQuery.isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Card (Stitch BID-09) */}
      <section className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
              Danh sách phiên yêu thích
            </h1>
            <p className="mt-1 text-xs text-[#62626C]">
              Theo dõi nhanh các tài sản sắp mở hoặc đang đấu giá trực tiếp. Các phiên đã kết thúc
              vẫn được lưu lại để bạn đối chiếu.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            {counts.finished > 0 && (
              <button
                type="button"
                disabled={cleaning}
                onClick={handleCleanupFinished}
                className="flex h-10 items-center gap-2 rounded-lg border border-[#E5E5E9] px-3.5 text-xs font-medium text-[#62626C] transition-colors hover:border-[#B91C1C]/40 hover:bg-[#FEF2F2] hover:text-[#B91C1C] disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[18px]">delete_sweep</span>
                <span>Dọn dẹp phiên đã kết thúc ({counts.finished})</span>
              </button>
            )}
            <Link
              to={paths.auctions.getHref()}
              className="flex h-10 items-center gap-2 rounded-lg bg-[#09080E] px-4 text-xs font-bold text-white hover:bg-[#23222A]"
            >
              <span className="material-symbols-outlined text-[18px]">explore</span>
              <span>Khám phá thêm phiên</span>
            </Link>
          </div>
        </div>

        {/* Toolbar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5E9] pt-5">
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-1">
            {[
              { id: 'ALL', label: 'Tất cả', count: counts.all },
              { id: 'ACTIVE', label: 'Đang diễn ra', count: counts.active, dot: true },
              { id: 'SCHEDULED', label: 'Sắp diễn ra', count: counts.scheduled },
              { id: 'FINISHED', label: 'Đã kết thúc', count: counts.finished },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusTab(tab.id)}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors',
                  statusTab === tab.id
                    ? 'bg-[#09080E] font-bold text-white shadow-xs'
                    : 'text-[#62626C] hover:text-[#09080E]',
                )}
              >
                {tab.dot && <span className="h-2 w-2 animate-pulse rounded-full bg-[#B91C1C]" />}
                <span>{tab.label}</span>
                <span className="tabular-nums opacity-80">({tab.count})</span>
              </button>
            ))}
          </div>

          <div className="flex min-w-[280px] flex-1 flex-wrap items-center justify-end gap-2.5">
            <div className="relative w-48 xl:w-56">
              <span className="material-symbols-outlined absolute left-2.5 top-2.5 text-[18px] text-[#62626C]">
                search
              </span>
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Tìm trong danh sách..."
                className="h-9 w-full rounded-lg border border-[#E5E5E9] bg-white pl-8 pr-3 text-xs focus:border-[#09080E] focus:outline-none"
              />
            </div>

            {categories.length > 0 && (
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-9 cursor-pointer rounded-lg border border-[#E5E5E9] bg-white pl-3 pr-7 text-xs font-medium text-[#09080E] focus:border-[#09080E] focus:outline-none"
              >
                <option value="">Tất cả danh mục</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-9 cursor-pointer rounded-lg border border-[#E5E5E9] bg-white pl-3 pr-7 text-xs font-medium text-[#09080E] focus:border-[#09080E] focus:outline-none"
            >
              <option value="ENDING_SOON">Sắp kết thúc trước</option>
              <option value="PRICE_DESC">Giá cao đến thấp</option>
              <option value="PRICE_ASC">Giá thấp đến cao</option>
            </select>
          </div>
        </div>
      </section>

      {/* Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E5E5E9] bg-white p-12 text-center">
          <span className="material-symbols-outlined text-4xl text-[#62626C]/50">
            favorite_border
          </span>
          <p className="mt-2 text-sm font-semibold text-[#09080E]">
            Chưa có phiên đấu giá nào trong danh sách yêu thích
          </p>
          <p className="mt-1 text-xs text-[#62626C]">
            Hãy nhấn biểu tượng trái tim ở trang danh sách hoặc chi tiết phiên để theo dõi.
          </p>
          <Link
            to={paths.auctions.getHref()}
            className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-[#FE6807] px-5 text-xs font-bold text-[#09080E]"
          >
            Xem các phiên đấu giá
          </Link>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const badge = STATUS_BADGE[item.status] || {
              label: item.status,
              className: 'bg-[#F4F4F2] text-[#09080E]',
            };
            const isLive = item.status === 'ACTIVE';
            return (
              <article
                key={item.auctionId}
                className={cn(
                  'group relative flex flex-col overflow-hidden rounded-xl bg-white shadow-sm transition-all hover:shadow-md',
                  isLive ? 'border-2 border-[#FE6807]' : 'border border-[#E5E5E9]',
                )}
              >
                <div
                  className={cn(
                    'absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded px-2.5 py-1 text-[11px] font-bold tracking-tight shadow',
                    badge.className,
                  )}
                >
                  {badge.pulse && <span className="h-2 w-2 animate-ping rounded-full bg-white" />}
                  <span>{badge.label}</span>
                </div>

                <button
                  type="button"
                  title="Bỏ lưu phiên này"
                  disabled={removeMutation.isPending}
                  onClick={() => removeMutation.mutate(item.auctionId)}
                  className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#B91C1C] shadow backdrop-blur transition-transform hover:bg-white active:scale-95"
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    favorite
                  </span>
                </button>

                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.productTitle || `Phiên #${item.auctionId}`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                      Chưa có hình ảnh
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2 rounded bg-[#09080E]/75 px-2 py-0.5 font-mono text-[10px] text-white backdrop-blur">
                    LÔ #AUC-{item.auctionId}
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between space-y-4 p-4">
                  <div>
                    {item.categoryName && (
                      <div className="mb-1.5 flex items-center gap-2">
                        <span className="rounded border border-[#854D0E]/20 bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#854D0E]">
                          {item.categoryName}
                        </span>
                      </div>
                    )}
                    <Link
                      to={paths.auction.getHref(item.auctionId)}
                      className="line-clamp-2 text-sm font-bold leading-snug text-[#09080E] transition-colors hover:text-[#FE6807]"
                    >
                      {item.productTitle || `Phiên đấu giá #AUC-${item.auctionId}`}
                    </Link>
                    <p className="mt-1 text-[11px] text-[#62626C]">
                      Kết thúc: {formatDateTime(item.endAt)}
                    </p>
                  </div>

                  <div className="space-y-1.5 rounded-lg border border-[#FE6807]/20 bg-[#FFF7ED] p-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[11px] font-medium text-[#AD4300]">
                        {Number(item.bidCount || 0) > 0 ? 'Giá hiện tại:' : 'Giá khởi điểm:'}
                      </span>
                      <span className="font-mono text-base font-bold tabular-nums text-[#09080E]">
                        {formatCurrency(item.currentPrice ?? item.startingPrice)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#FE6807]/10 pt-1.5 text-[11px] text-[#62626C]">
                      <span>
                        Bước giá:{' '}
                        <strong className="tabular-nums text-[#09080E]">
                          {formatCurrency(item.bidIncrement ?? 0)}
                        </strong>
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[13px]">gavel</span>
                        <span className="tabular-nums">{item.bidCount ?? 0} lượt</span>
                      </span>
                    </div>
                  </div>

                  {isLive ? (
                    <Link
                      to={paths.auctionLive.getHref(item.auctionId)}
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#FE6807] text-sm font-bold tracking-tight text-[#09080E] shadow-sm transition-all hover:brightness-105"
                    >
                      <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                      <span>Vào phòng đấu ngay</span>
                    </Link>
                  ) : (
                    <Link
                      to={paths.auction.getHref(item.auctionId)}
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#E5E5E9] bg-white text-sm font-bold tracking-tight text-[#09080E] transition-colors hover:bg-[#F7F7F5]"
                    >
                      <span className="material-symbols-outlined text-[18px]">visibility</span>
                      <span>Xem chi tiết phiên</span>
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};
