import { useState } from 'react';
import { Link } from 'react-router';

import { Head } from '@/components/seo/head';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useMyAuctionResults } from '@/features/bidding/api/bidding-api';
import { BidderAccountSidebar } from '@/features/order-payments/components/bidder-account-sidebar';
import {
  getBidderStatusMeta,
  normalizeBidderStatus,
} from '@/features/order-payments/components/bidder-order-status';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

const AuctionResultsRoute = () => {
  const resultsQuery = useMyAuctionResults();
  const [activeTab, setActiveTab] = useState('won');

  const rows = Array.isArray(resultsQuery.data) ? resultsQuery.data : [];
  const wonRows = rows.filter((r) => r.isWinner);
  const lostRows = rows.filter((r) => !r.isWinner);
  const displayRows = activeTab === 'won' ? wonRows : lostRows;

  const totalWonValue = wonRows.reduce((sum, r) => sum + Number(r.winningBidAmount ?? 0), 0);
  const unpaidWonRows = wonRows.filter(
    (r) => normalizeBidderStatus(r.paymentStatus || r.orderStatus) === 'UNPAID',
  );
  const completedOrShippingRows = wonRows.filter((r) => {
    const st = normalizeBidderStatus(r.orderStatus);
    return st === 'AWAITTING DELIVERY' || st === 'DELIVERY' || st === 'COMPLETED';
  });

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      <Head title="Kết quả đấu giá của tôi" />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <BidderAccountSidebar activeKey="results" />

        <section className="space-y-6 lg:col-span-9">
          {/* Header & Summary KPI Cards (Stitch) */}
          <div className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
                  Kết quả đấu giá của tôi
                </h1>
                <p className="mt-1 text-xs text-[#62626C]">
                  Theo dõi các phiên đấu giá đã kết thúc, nghĩa vụ thanh toán và trạng thái bàn
                  giao.
                </p>
              </div>
              <Link
                to={paths.app.orders.getHref()}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#09080E] bg-white px-4 text-xs font-semibold text-[#09080E] hover:bg-[#F7F7F5]"
              >
                <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                <span>Xem đơn hàng của tôi</span>
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#E5E5E9] pt-6 md:grid-cols-4">
              <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3.5">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#62626C]">
                  Tổng phiên trúng
                </span>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-mono text-xl font-bold text-[#09080E]">
                    {wonRows.length}
                  </span>
                  <span className="text-xs text-[#62626C]">phiên</span>
                </div>
                <span className="mt-1 block font-mono text-[11px] font-medium text-[#62626C]">
                  Tổng: {formatCurrency(totalWonValue)}
                </span>
              </div>

              <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3.5">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#B91C1C]">
                  Chưa thanh toán
                </span>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-mono text-xl font-bold text-[#B91C1C]">
                    {unpaidWonRows.length}
                  </span>
                  <span className="text-xs text-[#B91C1C]">phiên</span>
                </div>
                <span className="mt-1 block text-[11px] font-medium text-[#B91C1C]">
                  Cần thanh toán sớm
                </span>
              </div>

              <div className="rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3.5">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#166534]">
                  Đã thanh toán &amp; giao
                </span>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-mono text-xl font-bold text-[#166534]">
                    {completedOrShippingRows.length}
                  </span>
                  <span className="text-xs text-[#166534]">phiên</span>
                </div>
                <span className="mt-1 block text-[11px] font-medium text-[#166534]">
                  Đã ghi nhận giao dịch
                </span>
              </div>

              <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3.5">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#62626C]">
                  Không trúng phiên
                </span>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-mono text-xl font-bold text-[#09080E]">
                    {lostRows.length}
                  </span>
                  <span className="text-xs text-[#62626C]">phiên</span>
                </div>
                <span className="mt-1 block text-[11px] font-medium text-[#62626C]">
                  Đã tham gia đặt giá
                </span>
              </div>
            </div>
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-2 rounded-t-xl border-b border-[#E5E5E9] bg-white px-4">
            <button
              type="button"
              onClick={() => setActiveTab('won')}
              className={cn(
                'flex items-center gap-2 border-b-2 px-4 py-3.5 text-sm transition-colors',
                activeTab === 'won'
                  ? 'border-[#FE6807] font-semibold text-[#09080E]'
                  : 'border-transparent font-medium text-[#62626C] hover:text-[#09080E]',
              )}
            >
              <span>Trúng đấu giá</span>
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 font-mono text-xs font-bold',
                  activeTab === 'won'
                    ? 'border border-[#FE6807]/30 bg-[#FFF1E8] text-[#FE6807]'
                    : 'bg-[#F7F7F5] text-[#62626C]',
                )}
              >
                {wonRows.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('lost')}
              className={cn(
                'flex items-center gap-2 border-b-2 px-4 py-3.5 text-sm transition-colors',
                activeTab === 'lost'
                  ? 'border-[#FE6807] font-semibold text-[#09080E]'
                  : 'border-transparent font-medium text-[#62626C] hover:text-[#09080E]',
              )}
            >
              <span>Không trúng đấu giá</span>
              <span className="rounded-full bg-[#F7F7F5] px-2 py-0.5 font-mono text-xs font-semibold text-[#62626C]">
                {lostRows.length}
              </span>
            </button>
          </div>

          {/* Urgent Payment Banner */}
          {activeTab === 'won' && unpaidWonRows.length > 0 && (
            <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#FEF08A] bg-[#FEFCE8] p-5 shadow-sm md:flex-row md:items-center">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FEF08A] text-[#854D0E]">
                  <span className="material-symbols-outlined text-[24px]">military_tech</span>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-[#854D0E]">
                      Chúc mừng! Bạn có {unpaidWonRows.length} phiên trúng đấu giá cần hoàn tất
                      thanh toán.
                    </h4>
                    <span className="rounded bg-[#FEF08A] px-2 py-0.5 text-[10px] font-bold uppercase text-[#854D0E]">
                      Cần hành động
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#854D0E]/90">
                    Vui lòng hoàn tất thanh toán phần còn lại (đã khấu trừ tiền cọc) để chuyển đơn
                    hàng sang trạng thái chờ giao.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Results List */}
          {resultsQuery.isLoading ? (
            <div className="flex h-48 items-center justify-center rounded-xl border border-[#E5E5E9] bg-white">
              <Spinner size="lg" />
            </div>
          ) : displayRows.length === 0 ? (
            <div className="rounded-xl border border-[#E5E5E9] bg-white p-12 text-center text-sm text-[#62626C]">
              {activeTab === 'won'
                ? 'Bạn chưa có phiên đấu giá thắng nào.'
                : 'Chưa có phiên đấu giá không trúng nào.'}
            </div>
          ) : (
            <div className="space-y-6">
              {displayRows.map((r) => {
                const paymentMeta = getBidderStatusMeta(r.paymentStatus || 'UNPAID');
                const orderMeta = r.orderStatus ? getBidderStatusMeta(r.orderStatus) : null;
                const isUnpaid = normalizeBidderStatus(r.paymentStatus) === 'UNPAID';

                return (
                  <article
                    key={r.auctionId}
                    className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E9] bg-[#F7F7F5] px-6 py-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <Link
                          to={paths.auction.getHref(r.auctionId)}
                          className="rounded border border-[#E5E5E9] bg-white px-2.5 py-1 font-mono text-xs font-bold text-[#09080E] hover:text-[#FE6807]"
                        >
                          LÔ #AUC-{r.auctionId}
                        </Link>
                        {r.closedAt && (
                          <span className="text-xs text-[#62626C]">
                            Chốt giá:{' '}
                            <strong className="font-mono text-[#09080E]">
                              {formatDateTime(r.closedAt)}
                            </strong>
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            'rounded-full px-3 py-1 text-xs font-bold',
                            r.isWinner
                              ? 'border border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
                              : 'bg-slate-100 text-slate-600',
                          )}
                        >
                          {r.isWinner ? 'TRÚNG ĐẤU GIÁ' : 'CHƯA TRÚNG'}
                        </span>
                        {r.isWinner && r.orderId && (
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold',
                              (orderMeta || paymentMeta).badgeClass,
                            )}
                          >
                            {(orderMeta || paymentMeta).shortLabel}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-12">
                      {/* Left: Product Image & Metadata */}
                      <div className="flex flex-col gap-3 md:col-span-5">
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#E5E5E9] bg-[#F7F7F5]">
                          {r.imageUrl ? (
                            <img
                              src={r.imageUrl}
                              alt={r.productTitle || `Phiên #AUC-${r.auctionId}`}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs text-[#62626C]">
                              Không có hình ảnh
                            </div>
                          )}
                        </div>
                        <div>
                          <Link
                            to={paths.auction.getHref(r.auctionId)}
                            className="text-base font-bold text-[#09080E] hover:text-[#FE6807]"
                          >
                            {r.productTitle || `Phiên đấu giá #AUC-${r.auctionId}`}
                          </Link>
                          {r.sellerName && (
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-[#62626C]">
                              <span className="material-symbols-outlined text-[15px] text-emerald-600">
                                verified
                              </span>
                              <span>
                                Người bán:{' '}
                                <strong className="text-[#09080E]">{r.sellerName}</strong>
                              </span>
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right: Financial Breakdown & Actions */}
                      <div className="flex flex-col justify-between md:col-span-7">
                        <div className="rounded-lg border border-[#E5E5E9] bg-[#FBF8FF] p-4">
                          <div className="flex items-center justify-between border-b border-[#E5E5E9] pb-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#09080E]">
                              Thông tin tài chính phiên đấu giá
                            </span>
                            {r.orderId && (
                              <span className="font-mono text-[11px] text-[#62626C]">
                                Đơn hàng #ORD-{r.orderId}
                              </span>
                            )}
                          </div>
                          <div className="mt-3 space-y-2 text-xs">
                            <div className="flex items-center justify-between text-[#62626C]">
                              <span>Giá trúng đấu giá chính thức:</span>
                              <span className="font-mono font-bold text-[#09080E]">
                                {r.winningBidAmount ? formatCurrency(r.winningBidAmount) : '—'}
                              </span>
                            </div>
                            {r.isWinner && (
                              <>
                                <div className="flex items-center justify-between text-[#166534]">
                                  <span>Tiền đặt cọc đã khóa (Escrow):</span>
                                  <span className="font-mono font-bold">
                                    -{formatCurrency(r.lockedDeposit ?? 0)}
                                  </span>
                                </div>
                                <div className="my-1 border-t border-dashed border-[#E5E5E9]" />
                                <div className="flex items-baseline justify-between pt-1">
                                  <span className="text-xs font-bold uppercase text-[#09080E]">
                                    Số tiền còn phải thanh toán:
                                  </span>
                                  <span className="font-mono text-xl font-bold text-[#FE6807]">
                                    {formatCurrency(r.payableAmount ?? 0)}
                                  </span>
                                </div>
                              </>
                            )}
                          </div>
                        </div>

                        {r.isWinner && r.orderId && (
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5E9] pt-4">
                            <div className="flex flex-wrap items-center gap-2">
                              {isUnpaid ? (
                                <Link
                                  to={paths.app.orderPay.getHref(r.orderId)}
                                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#FE6807] px-5 text-xs font-bold text-[#09080E] shadow-xs hover:bg-[#E05600]"
                                >
                                  <span className="material-symbols-outlined text-[18px]">
                                    account_balance_wallet
                                  </span>
                                  <span>
                                    Thanh toán ngay ({formatCurrency(r.payableAmount ?? 0)})
                                  </span>
                                </Link>
                              ) : (
                                <Link
                                  to={paths.app.orderPaymentResult.getHref(r.orderId)}
                                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#09080E] bg-white px-4 text-xs font-semibold text-[#09080E] hover:bg-[#F7F7F5]"
                                >
                                  <span className="material-symbols-outlined text-[18px]">
                                    receipt_long
                                  </span>
                                  <span>Xem kết quả thanh toán</span>
                                </Link>
                              )}
                              <Link
                                to={paths.app.orderDetail.getHref(r.orderId)}
                                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] px-4 text-xs font-semibold text-[#09080E] hover:bg-[#E5E5E9]/60"
                              >
                                Xem chi tiết đơn
                              </Link>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AuctionResultsRoute;
