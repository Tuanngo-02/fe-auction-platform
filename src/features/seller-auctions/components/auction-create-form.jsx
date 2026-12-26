import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useCreateSellerAuction } from '@/features/seller-auctions/api/create-seller-auction';
import { useApprovedProducts } from '@/features/seller-auctions/api/get-approved-products';
import { useSellerAuction } from '@/features/seller-auctions/api/get-seller-auction';
import { createSellerAuctionSchema } from '@/features/seller-auctions/components/auction-schemas';
import {
  formatDurationLabel,
  toIsoUtcString,
} from '@/features/seller-auctions/components/auction-status';
import { getErrorMessage } from '@/lib/api-client';

const toInputValue = (value) => (value === null || value === undefined ? '' : String(value));

/** `?productId=` chọn sẵn sản phẩm; `?relistFrom=` đăng lại phiên cũ (điền sẵn sản phẩm và giá). */
export const AuctionCreateForm = () => {
  const [searchParams] = useSearchParams();
  const relistFrom = searchParams.get('relistFrom') || '';
  const sourceQuery = useSellerAuction({ auctionId: relistFrom });

  if (!relistFrom) {
    return <AuctionCreateFormContent productId={searchParams.get('productId') || ''} />;
  }

  if (sourceQuery.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <Spinner size="lg" />
        <p className="text-sm text-[#62626C]">Đang tải thông tin phiên cũ...</p>
      </div>
    );
  }

  if (sourceQuery.isError || !sourceQuery.data) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-xl rounded-xl border border-[#E5E5E9] bg-white p-8 text-center shadow-2xs"
      >
        <h1 className="text-lg font-bold text-[#09080E]">Không thể tải phiên cần đăng lại</h1>
        <p className="mt-1.5 text-sm text-[#62626C]">
          {sourceQuery.isError ? getErrorMessage(sourceQuery.error) : 'Không tìm thấy phiên.'}
        </p>
        <Button type="button" size="sm" className="mt-5" onClick={() => sourceQuery.refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }

  const source = sourceQuery.data;
  return (
    <AuctionCreateFormContent
      key={relistFrom}
      productId={toInputValue(source.product?.productId)}
      source={source}
    />
  );
};

const AuctionCreateFormContent = ({ productId, source = null }) => {
  const navigate = useNavigate();

  const productIdField = useId();
  const startingPriceId = useId();
  const reservePriceId = useId();
  const bidIncrementId = useId();
  const startAtId = useId();
  const endAtId = useId();

  const productsQuery = useApprovedProducts();
  const products = productsQuery.data || [];

  const createMutation = useCreateSellerAuction({
    mutationConfig: {
      onSuccess: (created) => {
        if (created?.auctionId) {
          navigate(paths.sellerPortal.auctionDetail.getHref(created.auctionId), { replace: true });
        } else {
          navigate(paths.sellerPortal.auctions.getHref(), { replace: true });
        }
      },
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createSellerAuctionSchema),
    defaultValues: {
      productId,
      startingPrice: toInputValue(source?.startingPrice),
      reservePrice: toInputValue(source?.reservePrice),
      bidIncrement: toInputValue(source?.bidIncrement),
      startAt: '',
      endAt: '',
    },
  });

  const selectedProductId = useWatch({ control, name: 'productId' }) || '';
  const watchedStartAt = useWatch({ control, name: 'startAt' }) || '';
  const watchedEndAt = useWatch({ control, name: 'endAt' }) || '';

  const selectedProduct = products.find(
    (product) => String(product.productId) === String(selectedProductId),
  );
  const durationLabel = formatDurationLabel(watchedStartAt, watchedEndAt);

  const submitAuction = (values, submitForReview) => {
    createMutation.mutate({
      productId: Number(values.productId),
      startingPrice: Number(values.startingPrice),
      reservePrice: values.reservePrice.trim() !== '' ? Number(values.reservePrice) : null,
      bidIncrement: Number(values.bidIncrement),
      startAt: toIsoUtcString(values.startAt),
      endAt: toIsoUtcString(values.endAt),
      submitForReview,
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
          <span className="font-semibold text-[#09080E]">
            {source ? 'Đăng lại phiên' : 'Tạo phiên mới'}
          </span>
        </nav>
        <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
          {source ? `Đăng lại phiên #AUC-${source.auctionId}` : 'Tạo phiên đấu giá mới'}
        </h1>
        <p className="mt-1 text-sm text-[#62626C]">
          {source
            ? 'Sản phẩm và giá được điền sẵn từ phiên cũ. Hãy chọn thời gian mới rồi gửi duyệt.'
            : 'Thiết lập thông số giá và lịch trình cho sản phẩm đã được phê duyệt'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit((values) => submitAuction(values, true))}
        noValidate
        className="space-y-6"
      >
        {/* Block 1: Chọn sản phẩm */}
        <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
          <div className="mb-5 border-b border-[#F0F0F2] pb-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#09080E]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FFF1E8] text-xs font-bold text-[#FE6807]">
                1
              </span>
              <span>Sản phẩm đấu giá</span>
            </h2>
            <p className="mt-1 text-xs text-[#62626C]">
              Chỉ các sản phẩm đã được phê duyệt (APPROVED) mới đủ điều kiện tạo phiên đấu giá
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor={productIdField}
                className="block text-sm font-semibold text-[#09080E]"
              >
                Chọn sản phẩm <span className="text-[#ba1a1a]">*</span>
              </label>

              <select
                key={products.length > 0 ? 'loaded' : 'loading'}
                id={productIdField}
                disabled={productsQuery.isLoading || productsQuery.isError}
                className="h-11 w-full rounded-lg border border-[#E5E5E9] bg-white px-3.5 text-sm text-[#09080E] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20 disabled:bg-[#F7F7F5]"
                {...register('productId')}
              >
                <option value="">
                  {productsQuery.isLoading
                    ? 'Đang tải danh sách sản phẩm đã duyệt...'
                    : '-- Chọn sản phẩm đã được phê duyệt --'}
                </option>
                {products.map((product) => (
                  <option key={product.productId} value={String(product.productId)}>
                    #PRD-{product.productId} - {product.productInformation}
                  </option>
                ))}
              </select>

              {productsQuery.isError && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  Không thể tải danh sách sản phẩm: {getErrorMessage(productsQuery.error)}
                </p>
              )}

              {!productsQuery.isLoading && !productsQuery.isError && products.length === 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs text-[#854D0E]">
                  <span>
                    Bạn chưa có sản phẩm nào ở trạng thái đã duyệt. Hãy đăng tải sản phẩm và chờ phê
                    duyệt trước khi tạo phiên.
                  </span>
                  <Link
                    to={paths.sellerPortal.productNew.getHref()}
                    className="font-bold text-[#FE6807] hover:underline"
                  >
                    Đăng tải sản phẩm
                  </Link>
                </div>
              )}

              {errors.productId && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {errors.productId.message}
                </p>
              )}
            </div>

            {selectedProduct && (
              <div className="flex flex-col items-start gap-4 rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] p-4 sm:flex-row sm:items-center">
                {selectedProduct.thumbnailUrl ? (
                  <img
                    src={selectedProduct.thumbnailUrl}
                    alt={selectedProduct.productInformation}
                    className="h-20 w-20 shrink-0 rounded-lg border border-[#E5E5E9] bg-white object-cover"
                  />
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E9] bg-white text-[#62626C]">
                    <span aria-hidden="true" className="material-symbols-outlined text-3xl">
                      image
                    </span>
                  </div>
                )}
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-white px-2 py-0.5 font-mono text-xs font-bold text-[#62626C] border border-[#E5E5E9]">
                      #PRD-{selectedProduct.productId}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-semibold text-[#166534]">
                      <span aria-hidden="true" className="material-symbols-outlined text-sm">
                        verified
                      </span>
                      <span>Đã phê duyệt</span>
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#09080E]">
                    {selectedProduct.productInformation}
                  </p>
                  {selectedProduct.categoryName && (
                    <p className="text-xs text-[#62626C]">
                      Danh mục:{' '}
                      <strong className="font-medium text-[#09080E]">
                        {selectedProduct.categoryName}
                      </strong>
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Block 2: Cấu hình giá & Bước giá */}
        <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
          <div className="mb-5 border-b border-[#F0F0F2] pb-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#09080E]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FFF1E8] text-xs font-bold text-[#FE6807]">
                2
              </span>
              <span>Cấu hình giá &amp; Bước giá</span>
            </h2>
            <p className="mt-1 text-xs text-[#62626C]">
              Thiết lập giá khởi điểm, giá dự trữ (tùy chọn) và bước giá tối thiểu bằng VND
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Giá khởi điểm */}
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
                  placeholder="Ví dụ: 10000000"
                  className="h-11 w-full rounded-lg border border-[#E5E5E9] bg-white pl-9 pr-4 text-sm font-semibold text-[#09080E] placeholder:font-normal placeholder:text-[#9E9EA7] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
                  {...register('startingPrice')}
                />
              </div>
              <p className="text-xs text-[#62626C]">Giá mở màn của phiên đấu giá (lớn hơn 0).</p>
              {errors.startingPrice && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {errors.startingPrice.message}
                </p>
              )}
            </div>

            {/* Giá dự trữ */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={reservePriceId}
                  className="block text-sm font-semibold text-[#09080E]"
                >
                  Giá dự trữ (VND)
                </label>
                <span className="inline-flex items-center gap-1 text-xs text-[#62626C]">
                  <span aria-hidden="true" className="material-symbols-outlined text-sm">
                    visibility_off
                  </span>
                  <span>Tùy chọn • Bảo mật</span>
                </span>
              </div>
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
              <p className="text-xs text-[#62626C]">
                Mức giá tối thiểu để phiên thành công (nếu nhập phải lớn hơn hoặc bằng giá khởi
                điểm).
              </p>
              {errors.reservePrice && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {errors.reservePrice.message}
                </p>
              )}
            </div>

            {/* Bước giá tối thiểu */}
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
                  placeholder="Ví dụ: 500000"
                  className="h-11 w-full rounded-lg border border-[#E5E5E9] bg-white pl-9 pr-4 text-sm font-semibold text-[#09080E] placeholder:font-normal placeholder:text-[#9E9EA7] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
                  {...register('bidIncrement')}
                />
              </div>
              <p className="text-xs text-[#62626C]">
                Mức chênh lệch tối thiểu giữa hai lần đặt giá liên tiếp.
              </p>
              {errors.bidIncrement && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {errors.bidIncrement.message}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Block 3: Lịch trình tổ chức phiên */}
        <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
          <div className="mb-5 border-b border-[#F0F0F2] pb-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#09080E]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FFF1E8] text-xs font-bold text-[#FE6807]">
                3
              </span>
              <span>Lịch trình tổ chức phiên</span>
            </h2>
            <p className="mt-1 text-xs text-[#62626C]">
              Xác định thời điểm mở và đóng phiên đấu giá (theo giờ địa phương, tự động chuyển đổi
              sang UTC khi gửi)
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Thời gian bắt đầu */}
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
              <p className="text-xs text-[#62626C]">Thời điểm bắt đầu phải nằm ở tương lai.</p>
              {errors.startAt && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {errors.startAt.message}
                </p>
              )}
            </div>

            {/* Thời gian kết thúc */}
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
              <p className="text-xs text-[#62626C]">
                Thời điểm kết thúc phải sau thời điểm bắt đầu.
              </p>
              {errors.endAt && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {errors.endAt.message}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Notice */}
        <div className="flex items-start gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs leading-relaxed text-[#854D0E]">
          <span aria-hidden="true" className="material-symbols-outlined shrink-0 text-xl">
            info
          </span>
          <p>
            <strong className="font-bold">Lưu ý:</strong> Bạn có thể lưu bản nháp để tiếp tục chỉnh
            sửa sau, hoặc gửi duyệt ngay để ban quản trị xét duyệt phiên đấu giá lên sàn.
          </p>
        </div>

        {createMutation.isError && (
          <p
            role="alert"
            className="rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] p-3.5 text-sm font-medium text-[#93000a]"
          >
            {getErrorMessage(createMutation.error)}
          </p>
        )}

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-end gap-3 rounded-xl border border-[#E5E5E9] bg-white px-6 py-4 shadow-2xs">
          <Link
            to={paths.sellerPortal.auctions.getHref()}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-[#E5E5E9] bg-white px-5 text-sm font-semibold text-[#09080E] transition-colors hover:bg-[#F7F7F5]"
          >
            Hủy bỏ
          </Link>
          <Button
            type="button"
            variant="outline"
            isLoading={createMutation.isPending}
            onClick={handleSubmit((values) => submitAuction(values, false))}
          >
            <span aria-hidden="true" className="material-symbols-outlined text-lg">
              save
            </span>
            <span>Lưu nháp</span>
          </Button>
          <Button
            type="button"
            isLoading={createMutation.isPending}
            onClick={handleSubmit((values) => submitAuction(values, true))}
          >
            <span aria-hidden="true" className="material-symbols-outlined text-lg">
              gavel
            </span>
            <span>Gửi duyệt</span>
          </Button>
        </div>
      </form>
    </div>
  );
};
