import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useSellerAuction } from '@/features/seller-auctions/api/get-seller-auction';
import { useUpdateSellerAuction } from '@/features/seller-auctions/api/update-seller-auction';
import { editSellerAuctionSchema } from '@/features/seller-auctions/components/auction-schemas';
import {
  formatDurationLabel,
  toDateTimeLocalValue,
  toIsoUtcString,
} from '@/features/seller-auctions/components/auction-status';
import { AuctionStatusBadge } from '@/features/seller-auctions/components/auction-status-badge';
import { getErrorMessage } from '@/lib/api-client';

const AuctionEditFormContent = ({ auction }) => {
  const navigate = useNavigate();
  const startingPriceId = useId();
  const reservePriceId = useId();
  const bidIncrementId = useId();
  const startAtId = useId();
  const endAtId = useId();

  const updateMutation = useUpdateSellerAuction({
    mutationConfig: {
      onSuccess: () => {
        navigate(paths.sellerPortal.auctionDetail.getHref(auction.auctionId), { replace: true });
      },
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(editSellerAuctionSchema),
    defaultValues: {
      startingPrice:
        auction.startingPrice !== null && auction.startingPrice !== undefined
          ? String(auction.startingPrice)
          : '',
      reservePrice:
        auction.reservePrice !== null && auction.reservePrice !== undefined
          ? String(auction.reservePrice)
          : '',
      bidIncrement:
        auction.bidIncrement !== null && auction.bidIncrement !== undefined
          ? String(auction.bidIncrement)
          : '',
      startAt: toDateTimeLocalValue(auction.startAt),
      endAt: toDateTimeLocalValue(auction.endAt),
    },
  });

  const watchedStartAt = useWatch({ control, name: 'startAt' }) || '';
  const watchedEndAt = useWatch({ control, name: 'endAt' }) || '';
  const durationLabel = formatDurationLabel(watchedStartAt, watchedEndAt);

  const product = auction.product || null;
  const thumbnail = product?.images?.[0]?.imageUrl || null;

  const onSubmit = (values) => {
    updateMutation.mutate({
      auctionId: auction.auctionId,
      startingPrice: Number(values.startingPrice),
      reservePrice: values.reservePrice.trim() !== '' ? Number(values.reservePrice) : null,
      bidIncrement: Number(values.bidIncrement),
      startAt: toIsoUtcString(values.startAt),
      endAt: toIsoUtcString(values.endAt),
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Breadcrumb & Header */}
      <div>
        <nav
          aria-label="Breadcrumb"
          className="mb-1.5 flex items-center gap-1.5 text-xs text-[#62626C]"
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
            to={paths.sellerPortal.auctionDetail.getHref(auction.auctionId)}
            className="transition-colors hover:text-[#FE6807]"
          >
            #AUC-{auction.auctionId}
          </Link>
          <span aria-hidden="true" className="material-symbols-outlined text-sm">
            chevron_right
          </span>
          <span className="font-semibold text-[#09080E]">Chỉnh sửa</span>
        </nav>

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
            Chỉnh sửa phiên đấu giá #AUC-{auction.auctionId}
          </h1>
          <AuctionStatusBadge status={auction.status} />
        </div>
        <p className="mt-1 text-sm text-[#62626C]">
          Cập nhật cấu hình giá và lịch trình cho phiên đấu giá của bạn
        </p>
      </div>

      {/* Product Summary (Read-only) */}
      {product && (
        <section className="flex flex-col items-start gap-4 rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={product.productInformation}
              className="h-16 w-16 shrink-0 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]">
              <span aria-hidden="true" className="material-symbols-outlined text-2xl">
                inventory_2
              </span>
            </div>
          )}
          <div className="min-w-0">
            <span className="font-mono text-xs font-bold text-[#62626C]">
              #PRD-{product.productId}
            </span>
            <p className="mt-0.5 text-sm font-bold text-[#09080E]">{product.productInformation}</p>
            {product.categoryName && (
              <p className="mt-0.5 text-xs text-[#62626C]">Danh mục: {product.categoryName}</p>
            )}
          </div>
        </section>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        {/* Pricing */}
        <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
          <h2 className="mb-5 border-b border-[#F0F0F2] pb-3 text-base font-bold text-[#09080E]">
            Cấu hình giá &amp; Bước giá
          </h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor={startingPriceId}
                className="block text-sm font-semibold text-[#09080E]"
              >
                Giá khởi điểm (VND) <span className="text-[#ba1a1a]">*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-bold text-[#62626C]">
                  ₫
                </span>
                <input
                  id={startingPriceId}
                  type="number"
                  min="1"
                  step="1000"
                  className="h-11 w-full rounded-lg border border-[#E5E5E9] bg-white pl-9 pr-4 text-sm font-semibold text-[#09080E] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
                  {...register('startingPrice')}
                />
              </div>
              {errors.startingPrice && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {errors.startingPrice.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={reservePriceId}
                className="block text-sm font-semibold text-[#09080E]"
              >
                Giá dự trữ (VND, tùy chọn)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-bold text-[#62626C]">
                  ₫
                </span>
                <input
                  id={reservePriceId}
                  type="number"
                  min="1"
                  step="1000"
                  placeholder="Để trống nếu không đặt giá dự trữ"
                  className="h-11 w-full rounded-lg border border-[#E5E5E9] bg-white pl-9 pr-4 text-sm font-semibold text-[#09080E] placeholder:font-normal placeholder:text-[#9E9EA7] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
                  {...register('reservePrice')}
                />
              </div>
              {errors.reservePrice && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {errors.reservePrice.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={bidIncrementId}
                className="block text-sm font-semibold text-[#09080E]"
              >
                Bước giá tối thiểu (VND) <span className="text-[#ba1a1a]">*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-bold text-[#62626C]">
                  ₫
                </span>
                <input
                  id={bidIncrementId}
                  type="number"
                  min="1"
                  step="1000"
                  className="h-11 w-full rounded-lg border border-[#E5E5E9] bg-white pl-9 pr-4 text-sm font-semibold text-[#09080E] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
                  {...register('bidIncrement')}
                />
              </div>
              {errors.bidIncrement && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {errors.bidIncrement.message}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Schedule */}
        <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
          <h2 className="mb-5 border-b border-[#F0F0F2] pb-3 text-base font-bold text-[#09080E]">
            Lịch trình tổ chức phiên
          </h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor={startAtId} className="block text-sm font-semibold text-[#09080E]">
                Thời gian bắt đầu <span className="text-[#ba1a1a]">*</span>
              </label>
              <input
                id={startAtId}
                type="datetime-local"
                className="h-11 w-full rounded-lg border border-[#E5E5E9] bg-white px-3.5 text-sm font-medium text-[#09080E] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
                {...register('startAt')}
              />
              {errors.startAt && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {errors.startAt.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={endAtId} className="block text-sm font-semibold text-[#09080E]">
                  Thời gian kết thúc <span className="text-[#ba1a1a]">*</span>
                </label>
                {durationLabel && (
                  <span className="inline-flex items-center rounded border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-bold text-[#1D4ED8]">
                    Thời lượng: {durationLabel}
                  </span>
                )}
              </div>
              <input
                id={endAtId}
                type="datetime-local"
                className="h-11 w-full rounded-lg border border-[#E5E5E9] bg-white px-3.5 text-sm font-medium text-[#09080E] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
                {...register('endAt')}
              />
              {errors.endAt && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {errors.endAt.message}
                </p>
              )}
            </div>
          </div>
        </section>

        {updateMutation.isError && (
          <p
            role="alert"
            className="rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] p-3.5 text-sm font-medium text-[#93000a]"
          >
            {getErrorMessage(updateMutation.error)}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 rounded-xl border border-[#E5E5E9] bg-white px-6 py-4 shadow-2xs">
          <Link
            to={paths.sellerPortal.auctionDetail.getHref(auction.auctionId)}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-[#E5E5E9] bg-white px-5 text-sm font-semibold text-[#09080E] transition-colors hover:bg-[#F7F7F5]"
          >
            Hủy bỏ
          </Link>
          <Button type="submit" isLoading={updateMutation.isPending}>
            <span aria-hidden="true" className="material-symbols-outlined text-lg">
              save
            </span>
            <span>Lưu thay đổi</span>
          </Button>
        </div>
      </form>
    </div>
  );
};

export const AuctionEditForm = ({ auctionId }) => {
  const auctionQuery = useSellerAuction({ auctionId });

  if (auctionQuery.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <Spinner size="lg" />
        <p className="text-sm text-[#62626C]">Đang tải thông tin phiên đấu giá...</p>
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
            : 'Phiên đấu giá không tồn tại.'}
        </p>
        <div className="mt-5 flex justify-center gap-3">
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

  if (!auction.canEdit) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-[#E5E5E9] bg-white p-8 text-center shadow-2xs">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#FFFBEB] text-[#854D0E]">
          <span aria-hidden="true" className="material-symbols-outlined text-2xl">
            lock
          </span>
        </div>
        <h1 className="text-lg font-bold text-[#09080E]">
          Không thể chỉnh sửa phiên #AUC-{auction.auctionId}
        </h1>
        <div className="mt-2 flex justify-center">
          <AuctionStatusBadge status={auction.status} />
        </div>
        <p className="mt-3 text-sm text-[#62626C]">
          Phiên đấu giá ở trạng thái hiện tại không được phép chỉnh sửa. Chỉ các phiên nháp hoặc bị
          từ chối mới có thể cập nhật thông tin.
        </p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <Link
            to={paths.sellerPortal.auctionDetail.getHref(auction.auctionId)}
            className="inline-flex h-10 items-center rounded-lg bg-[#FE6807] px-4 text-sm font-bold text-[#09080E] hover:bg-[#e05600]"
          >
            Xem chi tiết phiên
          </Link>
          <Link
            to={paths.sellerPortal.auctions.getHref()}
            className="inline-flex h-10 items-center rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold text-[#09080E] hover:bg-[#F7F7F5]"
          >
            Danh sách phiên
          </Link>
        </div>
      </div>
    );
  }

  return <AuctionEditFormContent key={auction.auctionId} auction={auction} />;
};
