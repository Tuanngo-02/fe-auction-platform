import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useSellerOrders } from '@/features/seller-orders/api/get-seller-orders';
import {
  ORDER_STATUS_TABS,
  PAYMENT_STATUS_OPTIONS,
} from '@/features/seller-orders/components/order-status';
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from '@/features/seller-orders/components/order-status-badge';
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

export const SellerOrderList = () => {
  const [orderStatus, setOrderStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [keywordInput, setKeywordInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);

  const ordersQuery = useSellerOrders({
    filters: {
      orderStatus,
      paymentStatus,
      keyword,
      page,
      size: PAGE_SIZE,
    },
  });

  const data = ordersQuery.data || { items: [], totalElements: 0, page: 0, size: PAGE_SIZE };
  const items = data.items;
  const totalElements = data.totalElements;
  const totalPages = Math.max(1, Math.ceil(totalElements / PAGE_SIZE));
  const hasActiveFilters = Boolean(orderStatus || paymentStatus || keyword);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setKeyword(keywordInput.trim());
    setPage(0);
  };

  const handleResetFilters = () => {
    setOrderStatus('');
    setPaymentStatus('');
    setKeywordInput('');
    setKeyword('');
    setPage(0);
  };

  const startIndex = totalElements === 0 ? 0 : page * PAGE_SIZE + 1;
  const endIndex = Math.min(totalElements, (page + 1) * PAGE_SIZE);
  const visiblePages = getVisiblePages(page, totalPages);

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumb & Header */}
      <section className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-4 sm:flex-row sm:items-end">
        <div>
          <nav
            aria-label="Đường dẫn"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#62626C]"
          >
            <Link
              to={paths.sellerPortal.root.getHref()}
              className="transition-colors hover:text-[#09080E]"
            >
              Tổng quan
            </Link>
            <span aria-hidden="true" className="material-symbols-outlined text-sm">
              chevron_right
            </span>
            <span className="font-semibold text-[#09080E]">Đơn hàng bán</span>
          </nav>
          <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
            Danh sách đơn bán sau đấu giá
          </h1>
          <p className="mt-1 text-sm text-[#62626C]">
            Theo dõi trạng thái đơn hàng, thanh toán và tiến độ giao nhận của các phiên đã chốt
          </p>
        </div>

        <Link
          to={paths.sellerPortal.revenue.getHref()}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold text-[#09080E] shadow-2xs transition-colors hover:bg-[#F7F7F5]"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-lg text-[#FE6807]">
            bar_chart
          </span>
          <span>Báo cáo doanh thu</span>
        </Link>
      </section>

      {/* Filters & Toolbar */}
      <section className="space-y-4 rounded-xl border border-[#E5E5E9] bg-white p-4 shadow-2xs">
        <div
          role="tablist"
          aria-label="Lọc theo trạng thái đơn hàng"
          className="flex items-center gap-2 overflow-x-auto border-b border-[#F0F0F2] pb-3"
        >
          {ORDER_STATUS_TABS.map((tab) => {
            const isSelected = orderStatus === tab.value;
            return (
              <button
                key={tab.value || 'ALL'}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setOrderStatus(tab.value);
                  setPage(0);
                }}
                className={cn(
                  'inline-flex h-9 shrink-0 items-center rounded-lg px-3.5 text-xs font-semibold transition-colors',
                  isSelected
                    ? 'bg-[#09080E] font-bold text-white shadow-2xs'
                    : 'bg-[#F7F7F5] text-[#62626C] hover:bg-[#EAEAEA] hover:text-[#09080E]',
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center"
        >
          <div className="relative md:col-span-5">
            <span
              aria-hidden="true"
              className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-[#62626C]"
            >
              search
            </span>
            <input
              type="text"
              aria-label="Tìm kiếm đơn hàng"
              value={keywordInput}
              onChange={(event) => setKeywordInput(event.target.value)}
              placeholder="Tìm theo mã đơn, sản phẩm hoặc người mua..."
              className="h-10 w-full rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] pl-9 pr-3 text-sm text-[#09080E] placeholder:text-[#62626C] transition-colors focus:border-[#FE6807] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
            />
          </div>

          <div className="md:col-span-4">
            <select
              aria-label="Lọc theo trạng thái thanh toán"
              value={paymentStatus}
              onChange={(event) => {
                setPaymentStatus(event.target.value);
                setPage(0);
              }}
              className="h-10 w-full rounded-lg border border-[#E5E5E9] bg-white px-3 text-sm text-[#09080E] transition-colors focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
            >
              {PAYMENT_STATUS_OPTIONS.map((option) => (
                <option key={option.value || 'ALL_PAYMENT'} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 md:col-span-3 md:justify-end">
            <Button type="submit" variant="dark" size="sm" className="h-10 flex-1 px-4 md:flex-none">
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
                className="h-10 px-3"
                title="Đặt lại bộ lọc"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-base">
                  restart_alt
                </span>
                <span>Đặt lại</span>
              </Button>
            )}
          </div>
        </form>
      </section>

      {/* Main Orders Table */}
      <section className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-2xs">
        {ordersQuery.isLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16">
            <Spinner size="lg" />
            <p className="text-sm text-[#62626C]">Đang tải danh sách đơn hàng bán...</p>
          </div>
        ) : ordersQuery.isError ? (
          <div role="alert" className="flex flex-col items-center justify-center gap-3 px-6 py-16">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C]">
              <span aria-hidden="true" className="material-symbols-outlined text-2xl">
                error_outline
              </span>
            </div>
            <p className="text-sm font-semibold text-[#09080E]">
              Không thể tải danh sách đơn hàng bán
            </p>
            <p className="text-center text-xs text-[#62626C]">
              {getErrorMessage(ordersQuery.error)}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => ordersQuery.refetch()}
            >
              Thử lại
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]">
              <span aria-hidden="true" className="material-symbols-outlined text-3xl">
                receipt_long
              </span>
            </div>
            <h2 className="text-base font-bold text-[#09080E]">
              {hasActiveFilters ? 'Không tìm thấy đơn hàng phù hợp' : 'Chưa có đơn hàng bán nào'}
            </h2>
            <p className="max-w-md text-sm text-[#62626C]">
              {hasActiveFilters
                ? 'Hãy thử thay đổi bộ lọc trạng thái hoặc từ khóa tìm kiếm.'
                : 'Khi các phiên đấu giá của bạn kết thúc có người thắng, đơn hàng sẽ tự động xuất hiện tại đây.'}
            </p>
            {hasActiveFilters && (
              <Button type="button" variant="outline" size="sm" onClick={handleResetFilters}>
                Xóa bộ lọc
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="h-11 border-b border-[#E5E5E9] bg-[#F7F7F5] text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                    <th className="px-4 py-3">Mã đơn</th>
                    <th className="px-4 py-3">Sản phẩm</th>
                    <th className="px-4 py-3">Giá thắng</th>
                    <th className="px-4 py-3">Người mua</th>
                    <th className="px-4 py-3">Trạng thái đơn</th>
                    <th className="px-4 py-3">Thanh toán</th>
                    <th className="px-4 py-3">Ngày tạo</th>
                    <th className="px-5 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0F2] text-sm">
                  {items.map((item) => (
                    <tr key={item.orderId} className="transition-colors hover:bg-[#FAFAF9]">
                      <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                        <Link
                          to={paths.sellerPortal.order.getHref(item.orderId)}
                          className="font-mono text-xs font-bold text-[#09080E] transition-colors hover:text-[#FE6807]"
                        >
                          #ORD-{item.orderId}
                        </Link>
                      </td>

                      <td className="max-w-[300px] px-4 py-3.5 align-middle">
                        <div className="flex items-center gap-3">
                          {item.thumbnailUrl ? (
                            <img
                              src={item.thumbnailUrl}
                              alt={item.productInformation || `Đơn hàng #ORD-${item.orderId}`}
                              className="h-12 w-12 shrink-0 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]">
                              <span
                                aria-hidden="true"
                                className="material-symbols-outlined text-2xl"
                              >
                                inventory_2
                              </span>
                            </div>
                          )}
                          <div className="min-w-0">
                            <Link
                              to={paths.sellerPortal.order.getHref(item.orderId)}
                              className="line-clamp-2 font-semibold text-[#09080E] transition-colors hover:text-[#FE6807]"
                            >
                              {item.productInformation || `Sản phẩm #${item.productId ?? '—'}`}
                            </Link>
                            {item.auctionId && (
                              <Link
                                to={paths.sellerPortal.auctionResult.getHref(item.auctionId)}
                                className="mt-0.5 inline-block text-xs font-medium text-[#62626C] hover:text-[#FE6807] hover:underline"
                              >
                                Phiên #AUC-{item.auctionId}
                              </Link>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 align-middle font-bold text-[#09080E]">
                        {formatCurrency(item.winningPrice)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 align-middle font-medium text-[#09080E]">
                        {item.buyerAlias || '—'}
                      </td>

                      <td className="px-4 py-3.5 align-middle">
                        <OrderStatusBadge status={item.orderStatus} />
                      </td>

                      <td className="px-4 py-3.5 align-middle">
                        <PaymentStatusBadge status={item.paymentStatus} />
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 align-middle text-xs text-[#62626C]">
                        {formatDateTime(item.createdAt)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-3.5 text-right align-middle">
                        <Link
                          to={paths.sellerPortal.order.getHref(item.orderId)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E5E5E9] bg-white px-3 py-1.5 text-xs font-semibold text-[#09080E] shadow-2xs transition-colors hover:border-[#FE6807] hover:bg-[#FFF1E8] hover:text-[#09080E]"
                        >
                          <span>Xem</span>
                          <span aria-hidden="true" className="material-symbols-outlined text-sm">
                            chevron_right
                          </span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E5E5E9] bg-[#F7F7F5] px-4 py-3.5 sm:flex-row">
              <p className="text-xs text-[#62626C]">
                Hiển thị{' '}
                <span className="font-semibold text-[#09080E]">
                  {startIndex}–{endIndex}
                </span>{' '}
                trong tổng số{' '}
                <span className="font-semibold text-[#09080E]">{totalElements}</span> đơn bán
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page === 0 || ordersQuery.isFetching}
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
                        ? 'bg-[#FE6807] text-[#09080E] shadow-2xs'
                        : 'border border-[#E5E5E9] bg-white text-[#09080E] hover:bg-[#F4F4F2]',
                    )}
                  >
                    {pageIndex + 1}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={page + 1 >= totalPages || ordersQuery.isFetching}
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
    </div>
  );
};
