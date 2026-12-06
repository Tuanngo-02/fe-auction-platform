import { useState } from 'react';
import { Link } from 'react-router';

import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useRefundsList } from '@/features/refunds/api/get-refunds';
import { RefundDetailPanel } from '@/features/refunds/components/refund-detail-panel';
import { getRefundStatusMeta } from '@/features/refunds/utils/refund-meta';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

const PAGE_SIZE = 10;

export const RefundsList = () => {
  const [page, setPage] = useState(0);
  const [selectedRefundId, setSelectedRefundId] = useState(null);

  const refundsQuery = useRefundsList({ params: { page, size: PAGE_SIZE } });

  const items = refundsQuery.data?.items || [];
  const totalElements = refundsQuery.data?.totalElements ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalElements / PAGE_SIZE));

  const startIndex = totalElements === 0 ? 0 : page * PAGE_SIZE + 1;
  const endIndex = Math.min((page + 1) * PAGE_SIZE, totalElements);

  return (
    <div className="mx-auto w-full max-w-[1440px] py-2">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-6 md:flex-row md:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">Theo dõi hoàn tiền</h1>
            <span className="inline-flex items-center rounded-full border border-[#E5E5E9] bg-[#F4F4F2] px-2.5 py-0.5 text-xs font-semibold text-[#62626C]">
              {totalElements} giao dịch
            </span>
          </div>
          <p className="mt-1 text-sm text-[#62626C]">
            Tra cứu lịch sử yêu cầu hoàn tiền, số tiền được duyệt và trạng thái giải ngân từ hệ
            thống Escrow.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <Link
            to={paths.app.complaints.getHref()}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E5E5E9] bg-white px-4 text-xs font-semibold text-[#09080E] transition-colors hover:bg-[#F7F7F5]"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
              support_agent
            </span>
            <span>Khiếu nại của tôi</span>
          </Link>

          <button
            type="button"
            onClick={() => refundsQuery.refetch()}
            disabled={refundsQuery.isFetching}
            title="Làm mới"
            aria-label="Làm mới danh sách hoàn tiền"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E5E9] bg-white text-[#62626C] transition-colors hover:bg-[#F7F7F5] hover:text-[#09080E] disabled:opacity-50"
          >
            <span
              aria-hidden="true"
              className={cn(
                'material-symbols-outlined text-[18px]',
                refundsQuery.isFetching && 'animate-spin',
              )}
            >
              refresh
            </span>
          </button>
        </div>
      </div>

      {/* Main Layout: Table + Detail Panel */}
      <div
        className={cn(
          'mt-6 grid grid-cols-1 gap-6 items-start',
          selectedRefundId != null && 'lg:grid-cols-12',
        )}
      >
        <div className={cn(selectedRefundId != null ? 'lg:col-span-8' : 'w-full')}>
          {refundsQuery.isLoading ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E5E5E9] bg-white py-16">
              <Spinner size="lg" />
              <p className="text-sm text-[#62626C]">Đang tải danh sách hoàn tiền...</p>
            </div>
          ) : refundsQuery.isError ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-6 py-12 text-center">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-4xl text-[#B91C1C]"
              >
                error
              </span>
              <p className="text-sm font-semibold text-[#B91C1C]">
                Không thể tải danh sách hoàn tiền. Vui lòng thử lại.
              </p>
              <button
                type="button"
                onClick={() => refundsQuery.refetch()}
                className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#09080E] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#2f3039]"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-base">
                  refresh
                </span>
                Thử lại
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E5E5E9] bg-white px-6 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F4F4F2] text-[#62626C]">
                <span aria-hidden="true" className="material-symbols-outlined text-3xl">
                  account_balance_wallet
                </span>
              </div>
              <h2 className="text-base font-bold text-[#09080E]">Chưa có khoản hoàn tiền nào</h2>
              <p className="max-w-md text-xs leading-relaxed text-[#62626C]">
                Khi đơn hàng hủy hoặc khiếu nại tranh chấp được duyệt hoàn tiền, thông tin đối soát
                sẽ hiển thị tại đây.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-[0_1px_2px_rgba(9,8,14,0.04)]">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E5E9] bg-[#F7F7F5] text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                      <th className="px-4 py-3">Mã hoàn tiền</th>
                      <th className="px-4 py-3">Đơn hàng</th>
                      <th className="px-4 py-3">Sản phẩm</th>
                      <th className="px-4 py-3 text-right">Số tiền yêu cầu</th>
                      <th className="px-4 py-3 text-right">Đã duyệt</th>
                      <th className="px-4 py-3 text-right">Đã hoàn</th>
                      <th className="px-4 py-3">Trạng thái</th>
                      <th className="px-4 py-3">Ngày tạo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E9]">
                    {items.map((item) => {
                      const isSelected = selectedRefundId === item.refundId;
                      const statusMeta = getRefundStatusMeta(item.status);
                      return (
                        <tr
                          key={item.refundId}
                          onClick={() => setSelectedRefundId(item.refundId)}
                          className={cn(
                            'cursor-pointer transition-colors',
                            isSelected ? 'bg-[#FFF8F5]' : 'hover:bg-[#FAFAF9]',
                          )}
                        >
                          <td className="whitespace-nowrap px-4 py-3.5 font-bold text-[#09080E]">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedRefundId(item.refundId);
                              }}
                              className="text-left font-bold text-[#AD4300] hover:underline"
                            >
                              {item.refundId != null ? `#REF-${item.refundId}` : '—'}
                            </button>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-[#09080E]">
                            <div className="font-semibold">
                              {item.orderId != null ? `#ORD-${item.orderId}` : '—'}
                            </div>
                            {item.auctionId != null && (
                              <div className="text-[11px] text-[#62626C]">
                                Phiên #AUC-{item.auctionId}
                              </div>
                            )}
                          </td>
                          <td className="max-w-[220px] px-4 py-3.5">
                            <span
                              title={item.productInformation || undefined}
                              className="block truncate font-medium text-[#09080E]"
                            >
                              {item.productInformation || '—'}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-[#09080E]">
                            {formatCurrency(item.requestedAmount)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-[#09080E]">
                            {formatCurrency(item.approvedAmount)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right font-bold text-[#166534]">
                            {formatCurrency(item.refundedAmount)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5">
                            {statusMeta ? (
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                                  statusMeta.badgeClass,
                                )}
                              >
                                <span
                                  aria-hidden="true"
                                  className={cn('h-1.5 w-1.5 rounded-full', statusMeta.dotClass)}
                                />
                                {statusMeta.label}
                              </span>
                            ) : (
                              <span className="text-[#62626C]">—</span>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-[#62626C]">
                            {formatDateTime(item.createdAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalElements > 0 && (
                <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E5E5E9] bg-[#F7F7F5] px-4 py-3 sm:flex-row">
                  <div className="text-xs text-[#62626C]">
                    Hiển thị{' '}
                    <span className="font-bold text-[#09080E]">
                      {startIndex} - {endIndex}
                    </span>{' '}
                    trong tổng số <span className="font-bold text-[#09080E]">{totalElements}</span>{' '}
                    khoản hoàn tiền
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPage((prev) => Math.max(0, prev - 1))}
                      disabled={page <= 0}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5E5E9] bg-white px-3 text-xs font-medium text-[#09080E] transition-colors hover:bg-[#F7F7F5] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
                        chevron_left
                      </span>
                      <span>Trước</span>
                    </button>
                    <span className="px-2 text-xs font-semibold text-[#09080E]">
                      Trang {page + 1} / {totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPage((prev) => Math.min(totalPages - 1, prev + 1))}
                      disabled={page >= totalPages - 1}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5E5E9] bg-white px-3 text-xs font-medium text-[#09080E] transition-colors hover:bg-[#F7F7F5] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span>Sau</span>
                      <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
                        chevron_right
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {selectedRefundId != null && (
          <div className="lg:col-span-4">
            <RefundDetailPanel
              refundId={selectedRefundId}
              onClose={() => setSelectedRefundId(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
