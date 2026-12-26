import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useSellerAuctions } from '@/features/seller-auctions/api/get-seller-auctions';
import { AUCTION_STATUS_TABS } from '@/features/seller-auctions/components/auction-status';
import { AuctionStatusBadge } from '@/features/seller-auctions/components/auction-status-badge';
import { DeleteAuctionDialog } from '@/features/seller-auctions/components/delete-auction-dialog';
import { getErrorMessage } from '@/lib/api-client';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

const PAGE_SIZE = 10;

const getVisiblePages = (currentPage, totalPages) => {
  const maxVisible = 5;
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, index) => index);
  }
  const start = Math.max(0, Math.min(currentPage - 2, totalPages - maxVisible));
  return Array.from({ length: maxVisible }, (_, index) => start + index);
};

export const SellerAuctionList = () => {
  const [status, setStatus] = useState('');
  const [keywordInput, setKeywordInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [auctionToDelete, setAuctionToDelete] = useState(null);

  const auctionsQuery = useSellerAuctions({
    filters: {
      status,
      keyword,
      page,
      size: PAGE_SIZE,
    },
  });

  const data = auctionsQuery.data || { items: [], totalElements: 0, page: 0, size: PAGE_SIZE };
  const items = data.items;
  const totalElements = data.totalElements;
  const totalPages = Math.max(1, Math.ceil(totalElements / PAGE_SIZE));
  const hasActiveFilters = Boolean(status || keyword);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setKeyword(keywordInput.trim());
    setPage(0);
  };

  const handleResetFilters = () => {
    setStatus('');
    setKeywordInput('');
    setKeyword('');
    setPage(0);
  };

  const startIndex = totalElements === 0 ? 0 : page * PAGE_SIZE + 1;
  const endIndex = Math.min(totalElements, (page + 1) * PAGE_SIZE);
  const visiblePages = getVisiblePages(page, totalPages);

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
            Danh sách phiên đấu giá của tôi
          </h1>
          <p className="mt-1 text-sm text-[#62626C]">
            Quản lý, theo dõi tiến độ và kiểm soát toàn bộ các phiên đấu giá trực tuyến của bạn
          </p>
        </div>
        <Link
          to={paths.sellerPortal.auctionNew.getHref()}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#FE6807] px-5 text-sm font-bold text-[#09080E] shadow-xs transition-colors hover:bg-[#e05600]"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-xl">
            add_circle
          </span>
          <span>Tạo phiên đấu giá</span>
        </Link>
      </section>

      {/* Filters & Status Tabs */}
      <section className="space-y-4 rounded-xl border border-[#E5E5E9] bg-white p-4 shadow-2xs">
        <div
          role="tablist"
          aria-label="Lọc theo trạng thái phiên đấu giá"
          className="flex items-center gap-2 overflow-x-auto border-b border-[#F0F0F2] pb-3"
        >
          {AUCTION_STATUS_TABS.map((tab) => {
            const isSelected = status === tab.value;
            return (
              <button
                key={tab.value || 'ALL'}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setStatus(tab.value);
                  setPage(0);
                }}
                className={cn(
                  'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors',
                  isSelected
                    ? 'bg-[#09080E] font-bold text-white'
                    : 'bg-[#F7F7F5] text-[#62626C] hover:bg-[#EAEAEA] hover:text-[#09080E]',
                )}
              >
                {tab.value === 'ACTIVE' && (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 animate-pulse rounded-full bg-[#EF4444]"
                  />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="relative flex-1 sm:max-w-md">
            <span
              aria-hidden="true"
              className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-[#62626C]"
            >
              search
            </span>
            <input
              type="text"
              aria-label="Tìm kiếm phiên đấu giá"
              value={keywordInput}
              onChange={(event) => setKeywordInput(event.target.value)}
              placeholder="Tìm theo tên sản phẩm hoặc mã phiên..."
              className="h-10 w-full rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] pl-9 pr-3 text-sm text-[#09080E] placeholder:text-[#62626C] transition-colors focus:border-[#FE6807] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button type="submit" variant="dark" size="sm" className="h-10 px-4">
              <span aria-hidden="true" className="material-symbols-outlined text-base">
                filter_list
              </span>
              <span>Tìm kiếm</span>
            </Button>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
                className="h-10 px-3.5"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-base">
                  refresh
                </span>
                <span>Đặt lại</span>
              </Button>
            )}
          </div>
        </form>
      </section>

      {/* Main Table Section */}
      <section className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-2xs">
        {auctionsQuery.isLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16">
            <Spinner size="lg" />
            <p className="text-sm text-[#62626C]">Đang tải danh sách phiên đấu giá...</p>
          </div>
        ) : auctionsQuery.isError ? (
          <div role="alert" className="flex flex-col items-center justify-center gap-3 px-6 py-16">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C]">
              <span aria-hidden="true" className="material-symbols-outlined text-2xl">
                error_outline
              </span>
            </div>
            <p className="text-sm font-semibold text-[#09080E]">
              Không thể tải danh sách phiên đấu giá
            </p>
            <p className="text-center text-xs text-[#62626C]">
              {getErrorMessage(auctionsQuery.error)}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => auctionsQuery.refetch()}
            >
              Thử lại
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]">
              <span aria-hidden="true" className="material-symbols-outlined text-3xl">
                gavel
              </span>
            </div>
            <h2 className="text-base font-bold text-[#09080E]">
              {hasActiveFilters
                ? 'Không tìm thấy phiên đấu giá phù hợp'
                : 'Chưa có phiên đấu giá nào'}
            </h2>
            <p className="max-w-md text-sm text-[#62626C]">
              {hasActiveFilters
                ? 'Hãy thử thay đổi từ khóa hoặc chọn trạng thái khác để xem các phiên của bạn.'
                : 'Tạo phiên đấu giá đầu tiên từ các sản phẩm đã được phê duyệt của bạn.'}
            </p>
            {hasActiveFilters ? (
              <Button type="button" variant="outline" size="sm" onClick={handleResetFilters}>
                Xóa bộ lọc
              </Button>
            ) : (
              <Link
                to={paths.sellerPortal.auctionNew.getHref()}
                className="mt-1 inline-flex h-10 items-center gap-2 rounded-lg bg-[#FE6807] px-4 text-sm font-bold text-[#09080E] transition-colors hover:bg-[#e05600]"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-lg">
                  add_circle
                </span>
                <span>Tạo phiên đấu giá</span>
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="h-11 border-b border-[#E5E5E9] bg-[#F9F9F7] text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                    <th className="px-4 py-3">Phiên &amp; Sản phẩm</th>
                    <th className="px-4 py-3">Giá khởi điểm</th>
                    <th className="px-4 py-3">Giá hiện tại / Lượt bid</th>
                    <th className="px-4 py-3">Thời gian đấu giá</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-5 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0F2] text-sm">
                  {items.map((item) => {
                    const normalizedStatus = String(item.status || '').toUpperCase();
                    const canEditStatus =
                      normalizedStatus === 'DRAFT' || normalizedStatus === 'REJECTED';
                    const canDeleteStatus = normalizedStatus === 'DRAFT';
                    const canLiveStatus =
                      normalizedStatus === 'ACTIVE' || normalizedStatus === 'PAUSED';
                    const canResultStatus = normalizedStatus === 'FINISHED';

                    return (
                      <tr key={item.auctionId} className="transition-colors hover:bg-[#FAFAF9]">
                        <td className="max-w-[340px] px-4 py-3.5">
                          <div className="flex items-center gap-3.5">
                            {item.thumbnailUrl ? (
                              <img
                                src={item.thumbnailUrl}
                                alt={item.productInformation || `Phiên #AUC-${item.auctionId}`}
                                className="h-12 w-12 shrink-0 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]">
                                <span
                                  aria-hidden="true"
                                  className="material-symbols-outlined text-2xl"
                                >
                                  gavel
                                </span>
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={cn(
                                    'font-mono text-xs font-bold',
                                    normalizedStatus === 'ACTIVE'
                                      ? 'text-[#FE6807]'
                                      : 'text-[#62626C]',
                                  )}
                                >
                                  #AUC-{item.auctionId}
                                </span>
                                {item.productId && (
                                  <span className="font-mono text-[11px] text-[#62626C]">
                                    (#PRD-{item.productId})
                                  </span>
                                )}
                              </div>
                              <Link
                                to={paths.sellerPortal.auctionDetail.getHref(item.auctionId)}
                                className="mt-0.5 line-clamp-2 font-semibold text-[#09080E] transition-colors hover:text-[#FE6807]"
                              >
                                {item.productInformation || `Phiên đấu giá #${item.auctionId}`}
                              </Link>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5 font-medium text-[#62626C]">
                          {formatCurrency(item.startingPrice)}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5">
                          <div className="flex flex-col">
                            <span className="font-bold text-[#09080E]">
                              {formatCurrency(item.currentPrice)}
                            </span>
                            <span className="mt-0.5 text-xs text-[#62626C]">
                              {item.bidCount ?? 0} lượt trả giá
                            </span>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[#09080E]">
                              <span className="text-[#62626C]">Bắt đầu: </span>
                              <span className="font-medium">{formatDateTime(item.startAt)}</span>
                            </span>
                            <span className="text-[#09080E]">
                              <span className="text-[#62626C]">Kết thúc: </span>
                              <span className="font-medium">{formatDateTime(item.endAt)}</span>
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <AuctionStatusBadge status={item.status} />
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            {canLiveStatus && (
                              <Link
                                to={paths.sellerPortal.auctionLive.getHref(item.auctionId)}
                                className="inline-flex items-center gap-1 rounded-md bg-[#FE6807] px-2.5 py-1.5 text-xs font-bold text-[#09080E] shadow-2xs transition-colors hover:bg-[#e05600]"
                              >
                                <span
                                  aria-hidden="true"
                                  className="material-symbols-outlined text-sm"
                                >
                                  sensors
                                </span>
                                <span>Theo dõi</span>
                              </Link>
                            )}

                            {canResultStatus && (
                              <Link
                                to={paths.sellerPortal.auctionResult.getHref(item.auctionId)}
                                className="inline-flex items-center gap-1 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-1.5 text-xs font-semibold text-[#166534] transition-colors hover:bg-[#DCFCE7]"
                              >
                                <span>Kết quả</span>
                              </Link>
                            )}

                            <Link
                              to={paths.sellerPortal.auctionDetail.getHref(item.auctionId)}
                              className="inline-flex items-center rounded-md border border-[#E5E5E9] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#09080E] transition-colors hover:bg-[#F4F4F2]"
                            >
                              Xem
                            </Link>

                            {item.canRelist && (
                              <Link
                                to={paths.sellerPortal.auctionNew.getRelistHref(item.auctionId)}
                                className="inline-flex items-center gap-1 rounded-md bg-[#FE6807] px-2.5 py-1.5 text-xs font-bold text-[#09080E] shadow-2xs transition-colors hover:bg-[#e05600]"
                              >
                                <span
                                  aria-hidden="true"
                                  className="material-symbols-outlined text-sm"
                                >
                                  replay
                                </span>
                                <span>Đăng lại</span>
                              </Link>
                            )}

                            {canEditStatus && (
                              <Link
                                to={paths.sellerPortal.auctionEdit.getHref(item.auctionId)}
                                className="inline-flex items-center rounded-md border border-[#E5E5E9] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#09080E] transition-colors hover:bg-[#F4F4F2]"
                              >
                                Sửa
                              </Link>
                            )}

                            {canDeleteStatus && (
                              <button
                                type="button"
                                aria-label={`Xóa phiên #AUC-${item.auctionId}`}
                                title="Xóa phiên nháp"
                                onClick={() => setAuctionToDelete(item)}
                                className="inline-flex items-center gap-1 rounded-md border border-[#FCA5A5]/60 bg-[#FEF2F2] px-2.5 py-1.5 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEE2E2]"
                              >
                                <span
                                  aria-hidden="true"
                                  className="material-symbols-outlined text-sm"
                                >
                                  delete
                                </span>
                                <span>Xóa</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E5E5E9] bg-white px-4 py-3.5 sm:flex-row">
              <p className="text-xs text-[#62626C]">
                Hiển thị{' '}
                <span className="font-semibold text-[#09080E]">
                  {startIndex}–{endIndex}
                </span>{' '}
                trong tổng số <span className="font-semibold text-[#09080E]">{totalElements}</span>{' '}
                phiên
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page === 0 || auctionsQuery.isFetching}
                  onClick={() => setPage((prev) => Math.max(0, prev - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-[#E5E5E9] bg-white px-3 text-xs font-semibold text-[#09080E] transition-colors hover:bg-[#F4F4F2] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-sm">
                    chevron_left
                  </span>
                  <span>Trước</span>
                </button>

                {visiblePages.map((pageIndex) => (
                  <button
                    key={pageIndex}
                    type="button"
                    aria-current={pageIndex === page ? 'page' : undefined}
                    onClick={() => setPage(pageIndex)}
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-md text-xs font-bold transition-colors',
                      pageIndex === page
                        ? 'bg-[#FE6807] text-[#09080E]'
                        : 'border border-[#E5E5E9] bg-white text-[#09080E] hover:bg-[#F4F4F2]',
                    )}
                  >
                    {pageIndex + 1}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={page + 1 >= totalPages || auctionsQuery.isFetching}
                  onClick={() => setPage((prev) => Math.min(totalPages - 1, prev + 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-[#E5E5E9] bg-white px-3 text-xs font-semibold text-[#09080E] transition-colors hover:bg-[#F4F4F2] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>Sau</span>
                  <span aria-hidden="true" className="material-symbols-outlined text-sm">
                    chevron_right
                  </span>
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* SEL-11 Delete Draft Auction Dialog */}
      <DeleteAuctionDialog
        auction={auctionToDelete}
        isOpen={Boolean(auctionToDelete)}
        onClose={() => setAuctionToDelete(null)}
        onDeleted={() => {
          if (items.length === 1 && page > 0) {
            setPage((prev) => prev - 1);
          }
        }}
      />
    </div>
  );
};
