import { Link } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useSellerAuction } from '@/features/seller-auctions/api/get-seller-auction';
import { useSellerAuctionResult } from '@/features/seller-auctions/api/get-seller-auction-result';
import { getOrderStatusLabel } from '@/features/seller-auctions/components/auction-status';
import { AuctionStatusBadge } from '@/features/seller-auctions/components/auction-status-badge';
import { getErrorMessage } from '@/lib/api-client';
import { formatCurrency, formatDateTime } from '@/utils/format';

export const SellerAuctionResult = ({ auctionId }) => {
  const resultQuery = useSellerAuctionResult({ auctionId });
  const auctionQuery = useSellerAuction({ auctionId });

  if (resultQuery.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <Spinner size="lg" />
        <p className="text-sm text-[#62626C]">Đang tải kết quả phiên đấu giá...</p>
      </div>
    );
  }

  if (resultQuery.isError || !resultQuery.data) {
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
        <h1 className="text-lg font-bold text-[#09080E]">Không thể tải kết quả phiên đấu giá</h1>
        <p className="mt-1.5 text-sm text-[#62626C]">
          {resultQuery.isError
            ? getErrorMessage(resultQuery.error)
            : 'Chưa có dữ liệu kết quả cho phiên đấu giá này.'}
        </p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <Link
            to={paths.sellerPortal.auctions.getHref()}
            className="inline-flex h-10 items-center rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold text-[#09080E] hover:bg-[#F7F7F5]"
          >
            Quay lại danh sách
          </Link>
          {resultQuery.isError && (
            <Button type="button" size="sm" onClick={() => resultQuery.refetch()}>
              Thử lại
            </Button>
          )}
        </div>
      </div>
    );
  }

  const result = resultQuery.data;
  const auction = auctionQuery.data || null;
  const product = auction?.product || null;
  const thumbnail = product?.images?.[0]?.imageUrl || null;
  const hasWinner = Boolean(result.hasWinner);
  const hasOrder = result.orderId !== null && result.orderId !== undefined;

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumb & Header */}
      <div>
        <nav
          aria-label="Breadcrumb"
          className="mb-2 flex items-center gap-1.5 text-xs text-[#62626C]"
        >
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
            to={paths.sellerPortal.auctionDetail.getHref(result.auctionId || auctionId)}
            className="transition-colors hover:text-[#FE6807]"
          >
            #AUC-{result.auctionId || auctionId}
          </Link>
          <span aria-hidden="true" className="material-symbols-outlined text-sm">
            chevron_right
          </span>
          <span className="font-semibold text-[#09080E]">Kết quả phiên</span>
        </nav>

        <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-4 md:flex-row md:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
                Kết quả phiên #AUC-{result.auctionId || auctionId}
              </h1>
              <AuctionStatusBadge status={result.status} />
            </div>
            <p className="text-sm text-[#62626C]">
              Thời điểm kết thúc:{' '}
              <strong className="text-[#09080E]">{formatDateTime(result.endAt)}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {auction?.canRelist && (
              <Link
                to={paths.sellerPortal.auctionNew.getRelistHref(auction.auctionId)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#FE6807] bg-white px-4 text-sm font-bold text-[#FE6807] transition-colors hover:bg-[#FFF1E8]"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-lg">
                  replay
                </span>
                <span>Đăng lại</span>
              </Link>
            )}
            <Link
              to={paths.sellerPortal.auctionDetail.getHref(result.auctionId || auctionId)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold text-[#09080E] transition-colors hover:bg-[#F7F7F5]"
            >
              <span>Xem chi tiết phiên</span>
            </Link>
            <Link
              to={paths.sellerPortal.auctions.getHref()}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold text-[#09080E] transition-colors hover:bg-[#F7F7F5]"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-lg">
                arrow_back
              </span>
              <span>Quay lại danh sách</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Outcome Banner */}
      {hasWinner ? (
        <section className="flex items-start gap-4 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-5 text-[#166534] shadow-2xs">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#86EFAC] bg-[#DCFCE7]">
            <span aria-hidden="true" className="material-symbols-outlined text-2xl">
              emoji_events
            </span>
          </div>
          <div>
            <h2 className="text-base font-bold">Phiên đấu giá đã tìm thấy người thắng cuộc</h2>
            <p className="mt-1 text-sm text-[#15803D]">
              Phiên kết thúc lúc <strong>{formatDateTime(result.endAt)}</strong> với mức giá thắng{' '}
              <strong>{formatCurrency(result.winningPrice)}</strong> thuộc về người đấu giá{' '}
              <strong>{result.winnerAlias || '—'}</strong>.
            </p>
          </div>
        </section>
      ) : (
        <section className="flex items-start gap-4 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-5 text-[#854D0E] shadow-2xs">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#FCD34D] bg-[#FEF3C7]">
            <span aria-hidden="true" className="material-symbols-outlined text-2xl">
              info
            </span>
          </div>
          <div>
            <h2 className="text-base font-bold">Phiên đấu giá kết thúc không có người thắng</h2>
            <p className="mt-1 text-sm">
              Phiên đóng lúc <strong>{formatDateTime(result.endAt)}</strong> nhưng chưa có lượt đặt
              giá hợp lệ đạt điều kiện thắng (hoặc chưa đạt giá dự trữ).
            </p>
          </div>
        </section>
      )}

      {/* 2-Column Main Content */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column (7 cols): Winning Summary & Product */}
        <div className="space-y-6 lg:col-span-7">
          <section className="space-y-5 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
            <h2 className="flex items-center gap-2 border-b border-[#F0F0F2] pb-3 text-base font-bold text-[#09080E]">
              <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
                gavel
              </span>
              <span>Tổng kết kết quả đấu giá</span>
            </h2>

            <div className="rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#62626C]">
                Giá thắng cuối cùng
              </p>
              <p className="mt-1.5 text-3xl font-extrabold tabular-nums text-[#09080E]">
                {hasWinner ? formatCurrency(result.winningPrice) : '—'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-[#E5E5E9] bg-white p-4">
                <p className="text-xs text-[#62626C]">Người thắng cuộc</p>
                <p className="mt-1 text-base font-bold text-[#09080E]">
                  {hasWinner ? result.winnerAlias || '—' : 'Không có người thắng'}
                </p>
              </div>
              <div className="rounded-lg border border-[#E5E5E9] bg-white p-4">
                <p className="text-xs text-[#62626C]">Mã lượt đặt giá thắng</p>
                <p className="mt-1 font-mono text-base font-bold text-[#09080E]">
                  {result.winningBidId !== null && result.winningBidId !== undefined
                    ? `#BID-${result.winningBidId}`
                    : '—'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-[#F0F0F2] pt-4 sm:grid-cols-3">
              <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3.5 text-center">
                <p className="text-xs text-[#62626C]">Tổng lượt đặt giá</p>
                <p className="mt-1 text-lg font-extrabold text-[#09080E]">
                  {result.totalBids ?? 0}
                </p>
              </div>
              <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3.5 text-center">
                <p className="text-xs text-[#62626C]">Tổng người tham gia</p>
                <p className="mt-1 text-lg font-extrabold text-[#09080E]">
                  {result.totalBidders ?? 0}
                </p>
              </div>
              <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3.5 text-center">
                <p className="text-xs text-[#62626C]">Thời điểm kết thúc</p>
                <p className="mt-1 text-xs font-bold text-[#09080E]">
                  {formatDateTime(result.endAt)}
                </p>
              </div>
            </div>
          </section>

          {product && (
            <section className="flex flex-col items-start gap-4 rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
              {thumbnail ? (
                <img
                  src={thumbnail}
                  alt={product.productInformation}
                  className="h-20 w-20 shrink-0 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]">
                  <span aria-hidden="true" className="material-symbols-outlined text-3xl">
                    inventory_2
                  </span>
                </div>
              )}
              <div className="min-w-0">
                <span className="font-mono text-xs font-bold text-[#62626C]">
                  #PRD-{product.productId}
                </span>
                <p className="mt-0.5 text-sm font-bold text-[#09080E]">
                  {product.productInformation}
                </p>
                {product.categoryName && (
                  <p className="mt-0.5 text-xs text-[#62626C]">Danh mục: {product.categoryName}</p>
                )}
              </div>
            </section>
          )}
        </div>

        {/* Right Column (5 cols): Related Order */}
        <div className="lg:col-span-5">
          <section className="space-y-5 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
            <div className="flex items-center justify-between border-b border-[#F0F0F2] pb-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#09080E]">
                <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
                  receipt_long
                </span>
                <span>Đơn hàng liên quan</span>
              </h2>
              {hasOrder && (
                <span className="rounded bg-[#FFF1E8] px-2.5 py-0.5 font-mono text-xs font-bold text-[#a23f00]">
                  #ORD-{result.orderId}
                </span>
              )}
            </div>

            {hasOrder ? (
              <div className="space-y-4">
                <div className="divide-y divide-[#F0F0F2] rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] px-4 text-sm">
                  <div className="flex items-center justify-between py-3">
                    <span className="text-[#62626C]">Mã đơn hàng</span>
                    <span className="font-mono font-bold text-[#09080E]">
                      #ORD-{result.orderId}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-[#62626C]">Trạng thái đơn hàng</span>
                    <span className="rounded-full border border-[#E5E5E9] bg-white px-2.5 py-0.5 text-xs font-bold text-[#09080E]">
                      {getOrderStatusLabel(result.orderStatus)}
                    </span>
                  </div>
                </div>

                <Link
                  to={paths.sellerPortal.order.getHref(result.orderId)}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#FE6807] px-5 text-sm font-bold text-[#09080E] shadow-xs transition-colors hover:bg-[#e05600]"
                >
                  <span>Xem chi tiết đơn hàng #ORD-{result.orderId}</span>
                  <span aria-hidden="true" className="material-symbols-outlined text-lg">
                    arrow_forward
                  </span>
                </Link>
              </div>
            ) : (
              <div className="rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] p-4 text-sm text-[#62626C]">
                {hasWinner
                  ? 'Đơn hàng cho phiên đấu giá này chưa được khởi tạo.'
                  : 'Không có đơn hàng phát sinh vì phiên đấu giá không có người thắng.'}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
