import { useState } from 'react';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { cn } from '@/utils/cn';

import { useAuctions } from '../api/get-auctions';

import { AuctionCard } from './auction-card';

const PAGE_SIZE = 12;

const STATUS_TABS = [
  { value: '', label: 'Tất cả' },
  { value: 'SCHEDULED', label: 'Chuẩn bị diễn ra' },
  { value: 'ACTIVE', label: 'Đang diễn ra' },
  { value: 'FINISHED', label: 'Đã kết thúc' },
];

export const AuctionsList = ({ renderFavoriteButton }) => {
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState('');
  const [keyword, setKeyword] = useState('');

  const auctions = useAuctions({ keyword, status, page, size: PAGE_SIZE });

  const handleStatusChange = (nextStatus) => {
    setStatus(nextStatus);
    setPage(0);
  };

  const handleKeywordChange = (e) => {
    setKeyword(e.target.value);
    setPage(0);
  };

  const content = () => {
    if (auctions.isLoading) {
      return (
        <div className="flex h-48 items-center justify-center">
          <Spinner size="lg" />
        </div>
      );
    }

    if (auctions.isError) {
      return (
        <div className="rounded-md border border-dashed border-slate-300 p-8 text-center text-slate-500">
          Chưa tải được danh sách phiên đấu giá.
        </div>
      );
    }

    const { data, total } = auctions.data;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

    if (!data.length) {
      return (
        <p className="py-12 text-center text-slate-500">
          Không có phiên đấu giá nào phù hợp với bộ lọc.
        </p>
      );
    }

    return (
      <div className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((auction) => (
            <AuctionCard
              key={auction.auctionId ?? auction.id}
              auction={auction}
              renderFavoriteButton={renderFavoriteButton}
            />
          ))}
        </div>
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
          >
            Trước
          </Button>
          <span className="text-sm">
            Trang {page + 1} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Sau
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Lọc trạng thái"
        >
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value || 'ALL'}
              type="button"
              role="tab"
              aria-selected={status === tab.value}
              onClick={() => handleStatusChange(tab.value)}
              className={cn(
                'rounded-lg px-4 py-2 text-sm font-semibold transition-colors',
                status === tab.value
                  ? 'bg-[#09080E] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={keyword}
          onChange={handleKeywordChange}
          placeholder="Tìm theo tên sản phẩm..."
          className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#09080E] focus:outline-none sm:w-72"
        />
      </div>

      {content()}
    </div>
  );
};
