import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useSellerAuction } from '@/features/seller-auctions/api/get-seller-auction';
import { useSubmitSellerAuction } from '@/features/seller-auctions/api/submit-seller-auction';
import {
  formatDurationLabel,
  getModerationActionLabel,
} from '@/features/seller-auctions/components/auction-status';
import { AuctionStatusBadge } from '@/features/seller-auctions/components/auction-status-badge';
import { DeleteAuctionDialog } from '@/features/seller-auctions/components/delete-auction-dialog';
import { getErrorMessage } from '@/lib/api-client';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

export const SellerAuctionDetail = ({ auctionId }) => {
  const navigate = useNavigate();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const auctionQuery = useSellerAuction({ auctionId });
  const submitMutation = useSubmitSellerAuction();

  if (auctionQuery.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <Spinner size="lg" />
        <p className="text-sm text-[#62626C]">Đang tải chi tiết phiên đấu giá...</p>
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
        <h1 className="text-lg font-bold text-[#09080E]">Không thể tải thông tin phiên đấu giá</h1>
        <p className="mt-1.5 text-sm text-[#62626C]">
          {auctionQuery.isError
            ? getErrorMessage(auctionQuery.error)
            : 'Phiên đấu giá không tồn tại hoặc đã bị xóa.'}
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
  const product = auction.product || null;
  const images = Array.isArray(product?.images) ? product.images : [];
  const safeIndex = images.length > 0 ? Math.min(selectedImageIndex, images.length - 1) : 0;
  const activeImage = images[safeIndex] || null;

  const normalizedStatus = String(auction.status || '').toUpperCase();
  const canLive = normalizedStatus === 'ACTIVE' || normalizedStatus === 'PAUSED';
  const canViewResult = normalizedStatus === 'FINISHED';
  const durationLabel = formatDurationLabel(auction.startAt, auction.endAt);
  const moderation = auction.latestModeration || null;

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
          <span className="font-semibold text-[#09080E]">Chi tiết #AUC-{auction.auctionId}</span>
        </nav>

        <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-4 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
                Chi tiết phiên đấu giá #AUC-{auction.auctionId}
              </h1>
              <AuctionStatusBadge status={auction.status} />
            </div>
            <p className="text-sm text-[#62626C]">
              Thông tin cấu hình giá, lịch trình và kết quả xét duyệt của phiên đấu giá
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={paths.sellerPortal.auctions.getHref()}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold text-[#09080E] shadow-2xs transition-colors hover:bg-[#F7F7F5]"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-lg">
                arrow_back
              </span>
              <span>Quay lại danh sách</span>
            </Link>

            {canLive && (
              <Link
                to={paths.sellerPortal.auctionLive.getHref(auction.auctionId)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#FE6807] px-4 text-sm font-bold text-[#09080E] shadow-2xs transition-colors hover:bg-[#e05600]"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-lg">
                  sensors
                </span>
                <span>Theo dõi trực tiếp</span>
              </Link>
            )}

            {auction.canRelist && (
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
            {canViewResult && (
              <Link
                to={paths.sellerPortal.auctionResult.getHref(auction.auctionId)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#FE6807] px-4 text-sm font-bold text-[#09080E] shadow-2xs transition-colors hover:bg-[#e05600]"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-lg">
                  emoji_events
                </span>
                <span>Xem kết quả phiên</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column (7 cols): Product Info + Gallery */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E9] pb-4">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#09080E]">
                <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
                  inventory_2
                </span>
                <span>Sản phẩm đấu giá</span>
              </h2>
              {product?.productId && (
                <span className="rounded-md border border-[#E5E5E9] bg-[#F7F7F5] px-2.5 py-1 font-mono text-xs font-bold text-[#62626C]">
                  #PRD-{product.productId}
                </span>
              )}
            </div>

            {/* Main Image */}
            <div className="mb-4 h-[320px] w-full overflow-hidden rounded-lg border border-[#E5E5E9] bg-[#F4F4F2] sm:h-[380px]">
              {activeImage ? (
                <img
                  src={activeImage.imageUrl}
                  alt={product?.productInformation || `Sản phẩm #PRD-${product?.productId}`}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-[#62626C]">
                  <span aria-hidden="true" className="material-symbols-outlined text-4xl">
                    image_not_supported
                  </span>
                  <span className="text-sm">Chưa có hình ảnh sản phẩm</span>
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="mb-5 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {images.map((image, index) => (
                  <button
                    key={image.imageId || `${image.imageUrl}-${index}`}
                    type="button"
                    onClick={() => setSelectedImageIndex(index)}
                    className={cn(
                      'h-20 overflow-hidden rounded-lg border-2 bg-[#F4F4F2] transition-all',
                      index === safeIndex
                        ? 'border-[#FE6807] ring-2 ring-[#FE6807]/20'
                        : 'border-[#E5E5E9] opacity-75 hover:opacity-100',
                    )}
                  >
                    <img
                      src={image.imageUrl}
                      alt={`Ảnh thu nhỏ ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3">
                  <p className="text-xs text-[#62626C]">Danh mục</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#09080E]">
                    {product?.categoryName || '—'}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3">
                  <p className="text-xs text-[#62626C]">Tình trạng</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#09080E]">
                    {product?.condition || '—'}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3">
                  <p className="text-xs text-[#62626C]">Trạng thái sản phẩm</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#09080E]">
                    {product?.approvalStatus || '—'}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-1.5 text-sm font-bold text-[#09080E]">Thông tin sản phẩm</h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-[#09080E]">
                  {product?.productInformation || '—'}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column (5 cols): Pricing, Schedule, Moderation, Actions */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Pricing Card */}
          <section className="space-y-4 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
            <h2 className="flex items-center gap-2 border-b border-[#E5E5E9] pb-3 text-base font-bold text-[#09080E]">
              <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
                payments
              </span>
              <span>Thông số giá &amp; Trạng thái đặt giá</span>
            </h2>

            <div className="rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#62626C]">
                Giá khởi điểm
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#09080E]">
                {formatCurrency(auction.startingPrice)}
              </p>
            </div>

            <div className="divide-y divide-[#F0F0F2] text-sm">
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#62626C]">Giá dự trữ (bảo mật)</span>
                <span className="font-bold text-[#09080E]">
                  {auction.reservePrice !== null && auction.reservePrice !== undefined
                    ? formatCurrency(auction.reservePrice)
                    : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#62626C]">Bước giá tối thiểu</span>
                <span className="font-bold text-[#09080E]">
                  {formatCurrency(auction.bidIncrement)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#62626C]">Giá hiện tại</span>
                <span className="font-bold text-[#FE6807]">
                  {formatCurrency(auction.currentPrice)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#62626C]">Tổng số lượt đặt giá</span>
                <span className="font-bold text-[#09080E]">{auction.bidCount ?? 0} lượt</span>
              </div>
            </div>
          </section>

          {/* Schedule Card */}
          <section className="space-y-3 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
            <h2 className="flex items-center gap-2 border-b border-[#E5E5E9] pb-3 text-base font-bold text-[#09080E]">
              <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
                schedule
              </span>
              <span>Lịch trình phiên đấu giá</span>
            </h2>

            <div className="divide-y divide-[#F0F0F2] text-sm">
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#62626C]">Thời gian bắt đầu</span>
                <span className="font-semibold text-[#09080E]">
                  {formatDateTime(auction.startAt)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#62626C]">Thời gian kết thúc</span>
                <span className="font-semibold text-[#09080E]">
                  {formatDateTime(auction.endAt)}
                </span>
              </div>
              {durationLabel && (
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[#62626C]">Thời lượng dự kiến</span>
                  <span className="font-semibold text-[#09080E]">{durationLabel}</span>
                </div>
              )}
            </div>
          </section>

          {/* Latest Moderation Result Card */}
          <section className="space-y-3 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
            <h2 className="flex items-center gap-2 border-b border-[#E5E5E9] pb-3 text-base font-bold text-[#09080E]">
              <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
                verified_user
              </span>
              <span>Kết quả xét duyệt mới nhất</span>
            </h2>

            {moderation ? (
              <div className="space-y-3 rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#62626C]">Quyết định</span>
                  <span className="text-sm font-bold text-[#09080E]">
                    {getModerationActionLabel(moderation.actionType)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#62626C]">
                  <span>Thời gian: {formatDateTime(moderation.actionTime)}</span>
                  {moderation.adminId !== null && moderation.adminId !== undefined && (
                    <span className="font-semibold text-[#09080E]">
                      Admin #{moderation.adminId}
                    </span>
                  )}
                </div>
                <div className="border-t border-[#E5E5E9] pt-2.5">
                  <p className="text-xs font-semibold text-[#62626C]">Lý do / Ghi chú:</p>
                  <p className="mt-1 whitespace-pre-line text-sm text-[#09080E]">
                    {moderation.reason ? moderation.reason : '—'}
                  </p>
                </div>
              </div>
            ) : (
              <p className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-4 text-sm text-[#62626C]">
                Chưa có kết quả xét duyệt từ quản trị viên.
              </p>
            )}
          </section>

          {/* Actions Card */}
          {(auction.canSubmit ||
            auction.canEdit ||
            auction.canDelete ||
            canLive ||
            canViewResult) && (
            <section className="flex flex-col gap-3 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
              <h2 className="text-sm font-bold text-[#09080E]">Thao tác phiên đấu giá</h2>

              {auction.canSubmit && (
                <Button
                  type="button"
                  className="w-full"
                  isLoading={submitMutation.isPending}
                  onClick={() => submitMutation.mutate(auction.auctionId)}
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-lg">
                    send
                  </span>
                  <span>Gửi duyệt phiên đấu giá</span>
                </Button>
              )}

              {submitMutation.isError && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] p-3 text-xs font-medium text-[#93000a]"
                >
                  {getErrorMessage(submitMutation.error)}
                </p>
              )}

              {auction.canEdit && (
                <Link
                  to={paths.sellerPortal.auctionEdit.getHref(auction.auctionId)}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold text-[#09080E] transition-colors hover:bg-[#F7F7F5]"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-lg">
                    edit
                  </span>
                  <span>Chỉnh sửa phiên</span>
                </Link>
              )}

              {auction.canDelete && (
                <button
                  type="button"
                  onClick={() => setShowDeleteDialog(true)}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-4 text-sm font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEE2E2]"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-lg">
                    delete
                  </span>
                  <span>Xóa phiên nháp</span>
                </button>
              )}

              {canLive && (
                <Link
                  to={paths.sellerPortal.auctionLive.getHref(auction.auctionId)}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#09080E] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#2f3039]"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-lg">
                    sensors
                  </span>
                  <span>Mở màn hình theo dõi trực tiếp</span>
                </Link>
              )}

              {canViewResult && (
                <Link
                  to={paths.sellerPortal.auctionResult.getHref(auction.auctionId)}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#09080E] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#2f3039]"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-lg">
                    emoji_events
                  </span>
                  <span>Xem kết quả &amp; Đơn hàng</span>
                </Link>
              )}
            </section>
          )}
        </div>
      </div>

      {/* SEL-11 Delete Draft Dialog */}
      <DeleteAuctionDialog
        auction={auction}
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onDeleted={() => navigate(paths.sellerPortal.auctions.getHref(), { replace: true })}
      />
    </div>
  );
};
