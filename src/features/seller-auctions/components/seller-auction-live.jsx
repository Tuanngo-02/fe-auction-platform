import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useAuctionBids } from '@/features/seller-auctions/api/get-auction-bids';
import { useSellerAuction } from '@/features/seller-auctions/api/get-seller-auction';
import { formatCountdownParts } from '@/features/seller-auctions/components/auction-status';
import {
  AuctionStatusBadge,
  BidValidityBadge,
} from '@/features/seller-auctions/components/auction-status-badge';
import { getErrorMessage } from '@/lib/api-client';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime, getRemainingMs } from '@/utils/format';

const REFRESH_INTERVAL_MS = 5000;
const BIDS_PAGE_SIZE = 20;

export const SellerAuctionLive = ({ auctionId }) => {
  const [page, setPage] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const auctionQuery = useSellerAuction({
    auctionId,
    queryConfig: {
      refetchInterval: REFRESH_INTERVAL_MS,
    },
  });

  const bidsQuery = useAuctionBids({
    auctionId,
    page,
    size: BIDS_PAGE_SIZE,
    queryConfig: {
      refetchInterval: REFRESH_INTERVAL_MS,
    },
  });

  if (auctionQuery.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <Spinner size="lg" />
        <p className="text-sm text-[#62626C]">Đang tải phòng theo dõi trực tiếp...</p>
      </div>
    );
  }

  if (auctionQuery.isError || !auctionQuery.data) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-xl rounded-xl border border-[#E5E5E9] bg-white p-8 text-center shadow-2xs"
      >
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C]">
          <span aria-hidden="true" className="material-symbols-outlined text-2xl">
            error_outline
          </span>
        </div>
        <h1 className="text-lg font-bold text-[#09080E]">Không thể tải dữ liệu phiên đấu giá</h1>
        <p className="mt-1.5 text-sm text-[#62626C]">
          {auctionQuery.isError
            ? getErrorMessage(auctionQuery.error)
            : 'Phiên đấu giá không tồn tại.'}
        </p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <Link
            to={paths.sellerPortal.auctions.getHref()}
            className="inline-flex h-10 items-center rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold text-[#09080E] hover:bg-[#F7F7F5]"
          >
            Quay lại danh sách
          </Link>
          {auctionQuery.isError && (
            <Button type="button" size="sm" onClick={() => auctionQuery.refetch()}>
              Thử lại
            </Button>
          )}
        </div>
      </div>
    );
  }

  const auction = auctionQuery.data;
  const bidsData = bidsQuery.data || {
    items: [],
    totalElements: 0,
    page: 0,
    size: BIDS_PAGE_SIZE,
    summary: {},
  };
  const summary = bidsData.summary || {};
  const bids = bidsData.items;
  const totalBidsElements = bidsData.totalElements;
  const totalPages = Math.max(1, Math.ceil(totalBidsElements / BIDS_PAGE_SIZE));

  const normalizedStatus = String(auction.status || '').toUpperCase();
  const isPaused = normalizedStatus === 'PAUSED';
  const isCancelled = normalizedStatus === 'CANCELLED';
  const isFinished = normalizedStatus === 'FINISHED';

  const currentPrice = summary.currentPrice ?? auction.currentPrice;
  const bidCount = summary.bidCount ?? auction.bidCount ?? 0;
  const bidderCount = summary.bidderCount ?? 0;

  const remainingMs =
    isCancelled || isFinished || !auction.endAt ? 0 : getRemainingMs(auction.endAt, now);
  const countdown = formatCountdownParts(remainingMs);
  const product = auction.product || null;
  const thumbnail = product?.images?.[0]?.imageUrl || null;

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#62626C]">
          <Link
            to={paths.sellerPortal.auctions.getHref()}
            className="transition-colors hover:text-[#FE6807]"
          >
            Phiên đấu giá
          </Link>
          <span aria-hidden="true" className="material-symbols-outlined text-sm">
            chevron_right
          </span>
          <Link
            to={paths.sellerPortal.auctionDetail.getHref(auction.auctionId)}
            className="transition-colors hover:text-[#FE6807]"
          >
            #AUC-{auction.auctionId}
          </Link>
          <span aria-hidden="true" className="material-symbols-outlined text-sm">
            chevron_right
          </span>
          <span className="font-semibold text-[#09080E]">Theo dõi trực tiếp</span>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to={paths.sellerPortal.auctionDetail.getHref(auction.auctionId)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E5E9] bg-white px-3.5 text-xs font-semibold text-[#09080E] transition-colors hover:bg-[#F7F7F5]"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-base">
              arrow_back
            </span>
            <span>Quay lại chi tiết</span>
          </Link>
          {isFinished && (
            <Link
              to={paths.sellerPortal.auctionResult.getHref(auction.auctionId)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#FE6807] px-3.5 text-xs font-bold text-[#09080E] transition-colors hover:bg-[#e05600]"
            >
              <span>Xem kết quả phiên</span>
            </Link>
          )}
        </div>
      </div>

      {/* Prominent Status Banners for PAUSED / CANCELLED / FINISHED */}
      {isPaused && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border-2 border-[#F59E0B] bg-[#FFFBEB] p-4 text-[#92400E] shadow-2xs"
        >
          <span aria-hidden="true" className="material-symbols-outlined shrink-0 text-2xl">
            pause_circle
          </span>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide">
              Phiên đấu giá đang tạm dừng (PAUSED)
            </h2>
            <p className="mt-1 text-xs leading-relaxed">
              Quản trị viên đã tạm dừng phiên đấu giá này. Hệ thống tạm ngừng tiếp nhận lượt đặt giá
              mới cho đến khi có thông báo tiếp theo.
            </p>
          </div>
        </div>
      )}

      {isCancelled && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border-2 border-[#EF4444] bg-[#FEF2F2] p-4 text-[#991B1B] shadow-2xs"
        >
          <span aria-hidden="true" className="material-symbols-outlined shrink-0 text-2xl">
            block
          </span>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide">
              Phiên đấu giá đã bị hủy (CANCELLED)
            </h2>
            <p className="mt-1 text-xs leading-relaxed">
              Phiên đấu giá này đã bị hủy và không còn hoạt động trên sàn.
            </p>
          </div>
        </div>
      )}

      {isFinished && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 text-[#166534]">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="material-symbols-outlined text-2xl">
              check_circle
            </span>
            <p className="text-sm font-semibold">
              Phiên đấu giá đã kết thúc. Bạn có thể xem chi tiết kết quả và đơn hàng liên quan.
            </p>
          </div>
          <Link
            to={paths.sellerPortal.auctionResult.getHref(auction.auctionId)}
            className="inline-flex h-9 items-center rounded-lg bg-[#166534] px-3.5 text-xs font-bold text-white hover:bg-[#14532D]"
          >
            Xem kết quả phiên
          </Link>
        </div>
      )}

      {/* Header & Countdown Banner */}
      <section className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-2xs">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <AuctionStatusBadge status={auction.status} />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E9] bg-[#F7F7F5] px-2.5 py-0.5 text-xs font-medium text-[#62626C]">
                <span aria-hidden="true" className="material-symbols-outlined text-sm text-[#16A34A]">
                  sync
                </span>
                <span>Tự động làm mới mỗi 5 giây</span>
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-[#09080E]">
              Theo dõi phiên đấu giá #AUC-{auction.auctionId}
            </h1>

            <p className="text-xs text-[#62626C]">
              Kết thúc dự kiến:{' '}
              <strong className="text-[#09080E]">{formatDateTime(auction.endAt)}</strong>
            </p>
          </div>

          {/* Countdown Timer */}
          <div className="shrink-0 rounded-xl bg-[#09080E] px-5 py-3.5 text-white shadow-sm">
            <div className="mb-1.5 flex items-center justify-between gap-3 text-[11px] font-bold uppercase tracking-wider text-[#DADAD8]">
              <span>Thời gian còn lại</span>
              <span aria-hidden="true" className="material-symbols-outlined text-base text-[#FE6807]">
                timer
              </span>
            </div>
            <div
              aria-label="Đồng hồ đếm ngược"
              className="flex items-baseline gap-1.5 font-mono text-2xl font-extrabold tabular-nums"
            >
              <span className="rounded bg-white/10 px-2 py-0.5">{countdown.days}</span>
              <span className="text-[11px] font-semibold text-[#DADAD8]">NGÀY</span>
              <span className="text-[#FE6807]">:</span>
              <span className="rounded bg-white/10 px-2 py-0.5">{countdown.hours}</span>
              <span className="text-[11px] font-semibold text-[#DADAD8]">GIỜ</span>
              <span className="text-[#FE6807]">:</span>
              <span className="rounded bg-white/10 px-2 py-0.5">{countdown.minutes}</span>
              <span className="text-[11px] font-semibold text-[#DADAD8]">PHÚT</span>
              <span className="text-[#FE6807]">:</span>
              <span className="rounded bg-[#FE6807]/20 px-2 py-0.5 text-[#FE6807]">
                {countdown.seconds}
              </span>
              <span className="text-[11px] font-semibold text-[#DADAD8]">GIÂY</span>
            </div>
          </div>
        </div>
      </section>

      {/* Read-only Seller Notice */}
      <div className="flex items-start gap-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs leading-relaxed text-[#854D0E]">
        <span aria-hidden="true" className="material-symbols-outlined shrink-0 text-lg">
          gavel
        </span>
        <p>
          <strong className="font-bold">Chế độ theo dõi Người bán (chỉ xem):</strong> Bạn đang theo
          dõi diễn biến đặt giá trực tiếp. Người bán không thể tự đặt giá trong phiên của mình.
        </p>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="relative overflow-hidden rounded-xl border border-[#FED7AA] bg-white p-5 shadow-2xs">
          <div className="absolute inset-x-0 top-0 h-1 bg-[#FE6807]" />
          <p className="text-xs font-bold uppercase tracking-wider text-[#62626C]">Giá hiện tại</p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#09080E]">
            {formatCurrency(currentPrice)}
          </p>
          <p className="mt-1 text-xs text-[#62626C]">
            Giá khởi điểm: {formatCurrency(auction.startingPrice)}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-2xs">
          <p className="text-xs font-bold uppercase tracking-wider text-[#62626C]">
            Tổng số lượt đặt giá
          </p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#09080E]">{bidCount}</p>
          <p className="mt-1 text-xs text-[#62626C]">
            Bước giá tối thiểu: {formatCurrency(auction.bidIncrement)}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-2xs">
          <p className="text-xs font-bold uppercase tracking-wider text-[#62626C]">
            Số người tham gia đấu giá
          </p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#09080E]">{bidderCount}</p>
          <p className="mt-1 text-xs text-[#62626C]">
            Giá dự trữ:{' '}
            {auction.reservePrice !== null && auction.reservePrice !== undefined
              ? formatCurrency(auction.reservePrice)
              : 'Không đặt'}
          </p>
        </div>
      </section>

      {/* Main Content: Product Summary + Bid History Table */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Product Summary */}
        {product && (
          <section className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-2xs lg:col-span-4">
            <h2 className="mb-4 border-b border-[#F0F0F2] pb-3 text-sm font-bold text-[#09080E]">
              Thông tin sản phẩm
            </h2>
            <div className="space-y-3">
              {thumbnail ? (
                <img
                  src={thumbnail}
                  alt={product.productInformation}
                  className="h-44 w-full rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] object-cover"
                />
              ) : (
                <div className="flex h-44 w-full items-center justify-center rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]">
                  <span aria-hidden="true" className="material-symbols-outlined text-4xl">
                    image
                  </span>
                </div>
              )}
              <span className="inline-block rounded border border-[#E5E5E9] bg-[#F7F7F5] px-2 py-0.5 font-mono text-xs font-semibold text-[#62626C]">
                #PRD-{product.productId}
              </span>
              <p className="text-sm font-bold text-[#09080E]">{product.productInformation}</p>
              {product.categoryName && (
                <p className="text-xs text-[#62626C]">Danh mục: {product.categoryName}</p>
              )}
            </div>
          </section>
        )}

        {/* Bid History Table */}
        <section
          className={cn(
            'overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-2xs',
            product ? 'lg:col-span-8' : 'lg:col-span-12',
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E9] px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-[#09080E]">Lịch sử đặt giá</h2>
              <p className="text-xs text-[#62626C]">
                Danh sách các lượt trả giá mới nhất của phiên đấu giá
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={bidsQuery.isFetching}
              onClick={() => {
                auctionQuery.refetch();
                bidsQuery.refetch();
              }}
            >
              <span aria-hidden="true" className="material-symbols-outlined text-sm">
                refresh
              </span>
              <span>Làm mới</span>
            </Button>
          </div>

          {bidsQuery.isLoading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-14">
              <Spinner size="md" />
              <p className="text-xs text-[#62626C]">Đang tải lịch sử đặt giá...</p>
            </div>
          ) : bidsQuery.isError ? (
            <div role="alert" className="p-8 text-center">
              <p className="text-sm font-semibold text-[#B91C1C]">
                Không thể tải lịch sử đặt giá: {getErrorMessage(bidsQuery.error)}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => bidsQuery.refetch()}
              >
                Thử lại
              </Button>
            </div>
          ) : bids.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
              <span aria-hidden="true" className="material-symbols-outlined text-4xl text-[#9E9EA7]">
                history
              </span>
              <p className="text-sm font-semibold text-[#09080E]">Chưa có lượt đặt giá nào</p>
              <p className="text-xs text-[#62626C]">
                Các lượt trả giá mới sẽ tự động hiển thị tại đây mỗi 5 giây.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="h-10 border-b border-[#E5E5E9] bg-[#F9F9F7] text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                      <th className="px-5 py-2.5">Người đặt giá</th>
                      <th className="px-4 py-2.5">Số tiền đặt</th>
                      <th className="px-4 py-2.5">Thời gian</th>
                      <th className="px-5 py-2.5 text-right">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0F2] text-sm">
                    {bids.map((bid, index) => {
                      const isLeading = page === 0 && index === 0;
                      return (
                        <tr
                          key={bid.bidId}
                          className={cn(
                            'transition-colors',
                            isLeading ? 'bg-[#F0FDF4]/70' : 'hover:bg-[#FAFAF9]',
                          )}
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-[#09080E]">
                                {bid.bidderAlias || '—'}
                              </span>
                              {isLeading && (
                                <span className="rounded-full bg-[#166534] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                                  Dẫn đầu
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 font-bold tabular-nums text-[#09080E]">
                            {formatCurrency(bid.bidAmount)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#62626C]">
                            {formatDateTime(bid.placedAt)}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <BidValidityBadge status={bid.validityStatus} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-[#E5E5E9] px-5 py-3 text-xs text-[#62626C]">
                  <span>
                    Trang <strong className="text-[#09080E]">{page + 1}</strong> / {totalPages} (
                    {totalBidsElements} lượt)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page === 0 || bidsQuery.isFetching}
                      onClick={() => setPage((prev) => Math.max(0, prev - 1))}
                      className="rounded-md border border-[#E5E5E9] bg-white px-3 py-1.5 font-semibold text-[#09080E] hover:bg-[#F7F7F5] disabled:opacity-50"
                    >
                      Trước
                    </button>
                    <button
                      type="button"
                      disabled={page + 1 >= totalPages || bidsQuery.isFetching}
                      onClick={() => setPage((prev) => Math.min(totalPages - 1, prev + 1))}
                      className="rounded-md border border-[#E5E5E9] bg-white px-3 py-1.5 font-semibold text-[#09080E] hover:bg-[#F7F7F5] disabled:opacity-50"
                    >
                      Sau
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};
