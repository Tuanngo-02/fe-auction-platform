import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { FormattedDescription } from '@/features/seller-products/components/formatted-description';
import { useConditions } from '@/features/seller-products/api/get-conditions';
import { useSellerProduct } from '@/features/seller-products/api/get-seller-product';
import { DeleteProductDialog } from '@/features/seller-products/components/delete-product-dialog';
import {
  AiCheckBadge,
  ApprovalStatusBadge,
} from '@/features/seller-products/components/product-status-badge';
import { ResubmitProductDialog } from '@/features/seller-products/components/resubmit-product-dialog';
import {
  getAiCheckSummary,
  getConditionLabel,
} from '@/features/seller-products/components/product-status';
import { getErrorMessage } from '@/lib/api-client';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

export const SellerProductDetail = ({ productId }) => {
  const navigate = useNavigate();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showResubmitDialog, setShowResubmitDialog] = useState(false);

  const productQuery = useSellerProduct({ productId });
  const conditionsQuery = useConditions();

  const conditions = conditionsQuery.data || [];

  if (productQuery.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <Spinner size="lg" />
        <p className="text-sm text-[#62626C]">Đang tải chi tiết sản phẩm...</p>
      </div>
    );
  }

  if (productQuery.isError || !productQuery.data) {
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
        <h1 className="text-lg font-bold text-[#09080E]">Không thể tải thông tin sản phẩm</h1>
        <p className="mt-1.5 text-sm text-[#62626C]">
          {productQuery.isError
            ? getErrorMessage(productQuery.error)
            : 'Sản phẩm không tồn tại hoặc đã bị xóa.'}
        </p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <Link
            to={paths.sellerPortal.products.getHref()}
            className="inline-flex h-10 items-center rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold text-[#09080E] hover:bg-[#F7F7F5]"
          >
            Quay lại danh sách
          </Link>
          {productQuery.isError && (
            <Button type="button" size="sm" onClick={() => productQuery.refetch()}>
              Thử lại
            </Button>
          )}
        </div>
      </div>
    );
  }

  const product = productQuery.data;
  const images = Array.isArray(product.images) ? product.images : [];
  const safeIndex = images.length > 0 ? Math.min(selectedImageIndex, images.length - 1) : 0;
  const activeImage = images[safeIndex] || null;
  const aiSuspectedCount = images.filter((img) => img.isAiGenerated).length;
  const hasLinkedAuction =
    product.linkedAuctionId !== null && product.linkedAuctionId !== undefined;

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumb & Header */}
      <div>
        <nav
          aria-label="Breadcrumb"
          className="mb-2 flex items-center gap-1.5 text-xs text-[#62626C]"
        >
          <Link
            to={paths.sellerPortal.products.getHref()}
            className="transition-colors hover:text-[#FE6807]"
          >
            Sản phẩm của tôi
          </Link>
          <span aria-hidden="true" className="material-symbols-outlined text-sm">
            chevron_right
          </span>
          <span className="font-semibold text-[#09080E]">
            Chi tiết sản phẩm #PRD-{product.productId}
          </span>
        </nav>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
              Chi tiết sản phẩm &amp; Kết quả kiểm duyệt
            </h1>
            <p className="mt-1 text-sm text-[#62626C]">
              Theo dõi kết quả kiểm tra ảnh AI và quyết định kiểm duyệt từ ban quản trị
            </p>
          </div>
          <Link
            to={paths.sellerPortal.products.getHref()}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold text-[#09080E] shadow-2xs transition-colors hover:bg-[#F7F7F5]"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-lg">
              arrow_back
            </span>
            <span>Quay lại danh sách</span>
          </Link>
        </div>
      </div>

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column (7 cols): Gallery + Specs */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          {/* Image Gallery Card */}
          <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
            <div className="relative mb-4 h-[340px] w-full overflow-hidden rounded-lg border border-[#E5E5E9] bg-[#F4F4F2] sm:h-[400px]">
              {activeImage ? (
                <>
                  <img
                    src={activeImage.imageUrl}
                    alt={`Hình ảnh sản phẩm #PRD-${product.productId}`}
                    className="h-full w-full object-contain"
                  />
                  {activeImage.isAiGenerated && (
                    <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#B91C1C]/40 bg-[#FEF2F2]/95 px-3 py-1 text-xs font-bold text-[#B91C1C] shadow-xs">
                      <span aria-hidden="true" className="material-symbols-outlined text-sm">
                        warning
                      </span>
                      <span>Ảnh bị AI nghi ngờ</span>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-[#62626C]">
                  <span aria-hidden="true" className="material-symbols-outlined text-4xl">
                    image_not_supported
                  </span>
                  <span className="text-sm">Sản phẩm chưa có hình ảnh</span>
                </div>
              )}
            </div>

            {activeImage?.isAiGenerated && (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">
                <span aria-hidden="true" className="material-symbols-outlined mt-0.5 text-base">
                  report_problem
                </span>
                <span>
                  Hình ảnh này bị hệ thống AI đánh dấu nghi ngờ có can thiệp hoặc tạo sinh bằng AI.
                  Nếu sản phẩm được phép chỉnh sửa, hãy thay thế bằng ảnh chụp thực tế rõ nét hơn.
                </span>
              </div>
            )}

            {images.length > 0 && (
              <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
                {images.map((image, index) => (
                  <button
                    key={image.imageId || `${image.imageUrl}-${index}`}
                    type="button"
                    onClick={() => setSelectedImageIndex(index)}
                    className={cn(
                      'relative h-20 overflow-hidden rounded-lg border-2 bg-[#F4F4F2] transition-all',
                      index === safeIndex
                        ? 'border-[#FE6807] ring-2 ring-[#FE6807]/20'
                        : image.isAiGenerated
                          ? 'border-[#B91C1C] opacity-85 hover:opacity-100'
                          : 'border-[#E5E5E9] opacity-75 hover:opacity-100',
                    )}
                  >
                    <img
                      src={image.imageUrl}
                      alt={`Ảnh thu nhỏ ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    {image.isAiGenerated && (
                      <span className="absolute inset-x-0 bottom-0 bg-[#B91C1C]/90 py-0.5 text-center text-[10px] font-bold uppercase text-white">
                        Nghi ngờ AI
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Product Details Card */}
          <section className="flex flex-col gap-5 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E9] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="rounded-md bg-[#FFF1E8] px-2.5 py-1 font-mono text-xs font-bold text-[#a23f00]">
                  #PRD-{product.productId}
                </span>
                <ApprovalStatusBadge status={product.approvalStatus} />
              </div>
              <span className="text-xs text-[#62626C]">
                Tạo lúc:{' '}
                <strong className="text-[#09080E]">{formatDateTime(product.createdAt)}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3">
                <p className="text-xs text-[#62626C]">Danh mục</p>
                <p className="mt-0.5 text-sm font-semibold text-[#09080E]">
                  {product.categoryName || '—'}
                </p>
              </div>
              <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3">
                <p className="text-xs text-[#62626C]">Tình trạng</p>
                <p className="mt-0.5 text-sm font-semibold text-[#09080E]">
                  {getConditionLabel(product.condition, conditions)}
                </p>
              </div>
              <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3">
                <p className="text-xs text-[#62626C]">Phiên đấu giá</p>
                <p className="mt-0.5 text-sm font-semibold text-[#09080E]">
                  {hasLinkedAuction ? `Đã gắn phiên #${product.linkedAuctionId}` : 'Chưa gắn phiên'}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-bold text-[#09080E]">Thông tin sản phẩm</h2>
              <p className="text-base font-semibold text-[#09080E]">
                {product.productName || product.productInformation}
              </p>
              {(product.brand || product.manufactureYear || product.origin) && (
                <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
                  {[
                    ['Thương hiệu', product.brand],
                    ['Năm sản xuất', product.manufactureYear],
                    ['Xuất xứ', product.origin],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3"
                    >
                      <dt className="text-xs text-[#62626C]">{label}</dt>
                      <dd className="mt-0.5 font-semibold text-[#09080E]">{value || '—'}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {product.description && (
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#62626C]">
                    Mô tả chi tiết
                  </p>
                  <FormattedDescription
                    text={product.description}
                    className="space-y-1 text-sm leading-relaxed text-[#09080E]"
                  />
                </div>
              )}
              {product.autoAuction && (
                <div className="flex items-start gap-2 rounded-lg border border-[#FE6807]/30 bg-[#FFF1E8]/60 p-3 text-xs text-[#AD4300]">
                  <span aria-hidden="true" className="material-symbols-outlined text-base">
                    event_upcoming
                  </span>
                  <span>
                    Phiên đấu giá tự động ({product.autoAuction.durationHours} giờ) sẽ được tạo và
                    gửi xét duyệt{' '}
                    {product.autoAuction.startMode === 'SCHEDULED'
                      ? 'theo thời điểm đã hẹn'
                      : 'ngay khi sản phẩm được phê duyệt'}
                    .
                  </span>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Column (5 cols): Moderation Results + Actions */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Moderation Card */}
          <section className="flex flex-col gap-5 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#09080E]">
              <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
                verified_user
              </span>
              <span>Kết quả kiểm duyệt</span>
            </h2>

            {/* Layer 1: AI Check */}
            <div className="flex flex-col gap-2.5 rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#09080E]">Kiểm tra ảnh bằng AI</span>
                <AiCheckBadge status={product.aiCheckStatus} />
              </div>
              <p className="text-xs leading-relaxed text-[#62626C]">
                {getAiCheckSummary({
                  aiCheckStatus: product.aiCheckStatus,
                  imageCount: images.length,
                  suspectedCount: aiSuspectedCount,
                })}
              </p>
            </div>

            {/* Layer 2: Admin Decision */}
            <div className="flex flex-col gap-3 rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#09080E]">
                  Kết quả kiểm duyệt mới nhất
                </span>
                <ApprovalStatusBadge
                  status={product.latestModeration?.decision || product.approvalStatus}
                />
              </div>

              {product.latestModeration ? (
                <>
                  <div>
                    <p className="text-xs font-semibold text-[#62626C]">Lý do / Ghi chú:</p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#09080E]">
                      {product.latestModeration.reason || 'Không có ghi chú thêm.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E5E9] pt-2.5 text-xs text-[#62626C]">
                    <span>Thời gian: {formatDateTime(product.latestModeration.decidedAt)}</span>
                    {product.latestModeration.adminId && (
                      <span className="font-semibold text-[#09080E]">
                        Admin #{product.latestModeration.adminId}
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-sm text-[#62626C]">
                  Chưa có quyết định kiểm duyệt từ quản trị viên.
                </p>
              )}
            </div>
          </section>

          {/* Actions Card */}
          <section className="flex flex-col gap-3 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
            <h2 className="text-sm font-bold text-[#09080E]">Thao tác sản phẩm</h2>

            {product.canResubmit && (
              <Button type="button" className="w-full" onClick={() => setShowResubmitDialog(true)}>
                <span aria-hidden="true" className="material-symbols-outlined text-lg">
                  published_with_changes
                </span>
                <span>Gửi lại kiểm duyệt</span>
              </Button>
            )}

            {product.canEdit && (
              <Link
                to={paths.sellerPortal.productEdit.getHref(product.productId)}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold text-[#09080E] transition-colors hover:bg-[#F7F7F5]"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-lg">
                  edit
                </span>
                <span>Chỉnh sửa sản phẩm</span>
              </Link>
            )}

            <button
              type="button"
              disabled={hasLinkedAuction}
              onClick={() => setShowDeleteDialog(true)}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-4 text-sm font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-lg">
                delete
              </span>
              <span>Xóa sản phẩm</span>
            </button>

            {hasLinkedAuction && (
              <p className="text-xs text-[#62626C]">
                Sản phẩm đang gắn với phiên đấu giá #{product.linkedAuctionId} nên không thể xóa.
              </p>
            )}
          </section>
        </div>
      </div>

      {/* SEL-05 Delete Confirmation */}
      <DeleteProductDialog
        product={product}
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onDeleted={() => navigate(paths.sellerPortal.products.getHref(), { replace: true })}
      />

      {/* SEL-06 Resubmit Dialog */}
      <ResubmitProductDialog
        product={product}
        isOpen={showResubmitDialog}
        onClose={() => setShowResubmitDialog(false)}
        onResubmitted={() => productQuery.refetch()}
      />
    </div>
  );
};
