import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router';

import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useCreateOrderReview } from '@/features/reviews/api/create-order-review';
import { useOrderReview } from '@/features/reviews/api/get-order-review';
import {
  createReviewSchema,
  getCounterpartRoleLabel,
  RATING_LABELS,
} from '@/features/reviews/utils/review-meta';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

const STARS = [1, 2, 3, 4, 5];

const ReviewForm = ({ orderId, counterpart }) => {
  const createMutation = useCreateOrderReview({ orderId });

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createReviewSchema),
    defaultValues: {
      rating: 0,
      reviewContent: '',
    },
  });

  const currentRating = useWatch({ control, name: 'rating' }) || 0;
  const currentContent = useWatch({ control, name: 'reviewContent' }) || '';

  const onSubmit = (values) => {
    createMutation.mutate({
      rating: values.rating,
      reviewContent: values.reviewContent?.trim() || '',
    });
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {/* Cột trái: Form đánh giá */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-6 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-[0_1px_2px_rgba(9,8,14,0.04)] lg:col-span-8"
      >
        <div>
          <h2 className="text-lg font-bold text-[#09080E]">
            Chi tiết trải nghiệm &amp; xếp hạng giao dịch
          </h2>
          <p className="mt-1 text-xs text-[#62626C]">
            Vui lòng cung cấp đánh giá trung thực về đối tác để nâng cao tính minh bạch của sàn đấu
            giá.
          </p>
        </div>

        {/* Chọn số sao 1-5 */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#E5E5E9] bg-[#FAFAF9] p-5 text-center">
          <span className="mb-2 text-xs font-bold uppercase tracking-wider text-[#09080E]">
            Chất lượng tổng thể trải nghiệm giao dịch{' '}
            <span aria-hidden="true" className="text-[#B91C1C]">
              *
            </span>
          </span>

          <div
            role="radiogroup"
            aria-label="Chọn số sao đánh giá"
            className="my-2 flex items-center gap-2"
          >
            {STARS.map((star) => {
              const isFilled = star <= currentRating;
              return (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={currentRating === star}
                  aria-label={`${star} sao`}
                  onClick={() => setValue('rating', star, { shouldValidate: true })}
                  className="rounded-lg p-1 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#FE6807]"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'material-symbols-outlined text-4xl transition-colors',
                      isFilled ? 'text-[#FE6807]' : 'text-[#D4D4D8]',
                    )}
                    style={isFilled ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  >
                    star
                  </span>
                </button>
              );
            })}
          </div>

          {currentRating > 0 ? (
            <div className="mt-1 inline-flex items-center gap-2">
              <span className="text-sm font-extrabold text-[#AD4300]">{currentRating}.0 / 5.0</span>
              <span className="text-sm font-bold text-[#09080E]">
                {RATING_LABELS[currentRating]}
              </span>
            </div>
          ) : (
            <span className="mt-1 text-xs text-[#62626C]">Nhấp vào sao để chọn điểm xếp hạng</span>
          )}

          {errors.rating && (
            <p role="alert" className="mt-2 text-xs font-semibold text-[#B91C1C]">
              {errors.rating.message}
            </p>
          )}
        </div>

        {/* Nội dung đánh giá */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="reviewContent" className="text-sm font-bold text-[#09080E]">
              Nội dung nhận xét chi tiết
            </label>
            <span
              className={cn(
                'text-xs font-semibold',
                currentContent.length > 1000 ? 'text-[#B91C1C]' : 'text-[#62626C]',
              )}
            >
              {currentContent.length} / 1000 ký tự
            </span>
          </div>
          <textarea
            id="reviewContent"
            rows={5}
            placeholder="Chia sẻ trải nghiệm của bạn về giao dịch, tốc độ xử lý và thái độ hợp tác của đối tác..."
            className="w-full resize-y rounded-lg border border-[#E5E5E9] bg-white p-3.5 text-sm leading-relaxed text-[#09080E] placeholder:text-[#9E9EA7] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
            {...register('reviewContent')}
          />
          {errors.reviewContent && (
            <p role="alert" className="text-xs font-semibold text-[#B91C1C]">
              {errors.reviewContent.message}
            </p>
          )}
        </div>

        {/* Hành động */}
        <div className="flex flex-col-reverse items-center justify-between gap-3 border-t border-[#F0F0F2] pt-4 sm:flex-row">
          <Link
            to={paths.app.refunds.getHref()}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#E5E5E9] bg-white px-5 text-xs font-semibold text-[#09080E] transition-colors hover:bg-[#F7F7F5] sm:w-auto"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
              arrow_back
            </span>
            <span>Quay lại</span>
          </Link>

          <button
            type="submit"
            disabled={createMutation.isPending}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#FE6807] px-7 text-sm font-bold text-[#09080E] shadow-sm transition-all hover:bg-[#E05800] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
              send
            </span>
            <span>{createMutation.isPending ? 'Đang gửi...' : 'Gửi đánh giá'}</span>
          </button>
        </div>
      </form>

      {/* Cột phải: Xem trước đánh giá */}
      <aside className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-[0_1px_2px_rgba(9,8,14,0.04)] lg:col-span-4">
        <div className="mb-4 flex items-center justify-between border-b border-[#F0F0F2] pb-3">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[20px] text-[#FE6807]"
            >
              preview
            </span>
            <h3 className="text-sm font-bold text-[#09080E]">Xem trước đánh giá</h3>
          </div>
          <span className="rounded bg-[#F4F4F2] px-2 py-0.5 text-[11px] font-semibold text-[#62626C]">
            Hiển thị công khai
          </span>
        </div>

        <div className="space-y-3 rounded-xl border border-[#E5E5E9] bg-[#FAFAF9] p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold text-[#09080E]">
              Đối tác: {counterpart?.alias || '—'}
            </div>
            <div className="flex items-center text-[#FE6807]">
              {STARS.map((star) => (
                <span
                  key={star}
                  aria-hidden="true"
                  className={cn(
                    'material-symbols-outlined text-[16px]',
                    star <= currentRating ? 'text-[#FE6807]' : 'text-[#D4D4D8]',
                  )}
                  style={star <= currentRating ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  star
                </span>
              ))}
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#09080E]">
            {currentContent.trim() || 'Nội dung nhận xét của bạn sẽ hiển thị tại đây.'}
          </p>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3">
          <span
            aria-hidden="true"
            className="material-symbols-outlined mt-0.5 shrink-0 text-base text-[#854D0E]"
          >
            lock
          </span>
          <span className="text-[11px] leading-snug text-[#62626C]">
            <strong className="text-[#09080E]">Tính bất biến:</strong> Mỗi giao dịch chỉ được gửi
            đánh giá 1 lần duy nhất và không thể tự ý chỉnh sửa sau khi gửi.
          </span>
        </div>
      </aside>
    </div>
  );
};

export const OrderReviewView = ({ orderId }) => {
  const reviewQuery = useOrderReview({ orderId });
  const data = reviewQuery.data;
  const counterpart = data?.counterpart;
  const existingReview = data?.review;

  return (
    <div className="mx-auto w-full max-w-[1200px] py-2">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-6 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
            Đánh giá sau giao dịch
          </h1>
          <p className="mt-1 text-sm text-[#62626C]">
            Đơn hàng <span className="font-bold text-[#09080E]">#ORD-{orderId}</span>
          </p>
        </div>

        <Link
          to={paths.app.complaintNew.getHref({ orderId })}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-[#E5E5E9] bg-white px-4 text-xs font-semibold text-[#AD4300] transition-colors hover:border-[#FE6807]/50 hover:bg-[#FFF8F5]"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
            report_problem
          </span>
          <span>Gặp sự cố? Gửi khiếu nại</span>
        </Link>
      </div>

      {reviewQuery.isLoading ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E5E5E9] bg-white py-16">
          <Spinner size="lg" />
          <p className="text-sm text-[#62626C]">Đang tải thông tin đánh giá đơn hàng...</p>
        </div>
      ) : reviewQuery.isError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-6 py-12 text-center">
          <span aria-hidden="true" className="material-symbols-outlined text-4xl text-[#B91C1C]">
            error
          </span>
          <p className="text-sm font-semibold text-[#B91C1C]">
            Không thể tải thông tin đánh giá cho đơn hàng này. Vui lòng thử lại.
          </p>
          <button
            type="button"
            onClick={() => reviewQuery.refetch()}
            className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#09080E] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#2f3039]"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-base">
              refresh
            </span>
            Thử lại
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Thẻ thông tin đối tác */}
          <section className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-[0_1px_2px_rgba(9,8,14,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#09080E] text-sm font-bold text-white">
                  {(counterpart?.alias || '?').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-xs font-medium text-[#62626C]">Đối tác giao dịch</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2">
                    <span className="text-base font-bold text-[#09080E]">
                      {counterpart?.alias || '—'}
                    </span>
                    <span className="inline-flex items-center rounded-full border border-[#E5E5E9] bg-[#F4F4F2] px-2.5 py-0.5 text-[11px] font-bold text-[#09080E]">
                      {getCounterpartRoleLabel(counterpart?.role)}
                    </span>
                  </div>
                </div>
              </div>

              {existingReview ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-1 text-xs font-bold text-[#166534]">
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-[15px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    check_circle
                  </span>
                  Đã gửi đánh giá
                </span>
              ) : data?.canReview ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-1 text-xs font-bold text-[#166534]">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#166534]" />
                  Đủ điều kiện đánh giá
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1 text-xs font-bold text-[#854D0E]">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#D97706]" />
                  Chưa thể đánh giá
                </span>
              )}
            </div>
          </section>

          {/* Trạng thái 1: Đã đánh giá */}
          {existingReview ? (
            <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-[0_1px_2px_rgba(9,8,14,0.04)]">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#F0F0F2] pb-4">
                <h2 className="text-base font-bold text-[#09080E]">Đánh giá bạn đã gửi</h2>
                <span className="text-xs text-[#62626C]">
                  Ngày gửi: {formatDateTime(existingReview.createdAt)}
                </span>
              </div>

              <div className="mb-4 flex items-center gap-2">
                <div
                  className="flex items-center gap-1"
                  aria-label={`Đánh giá ${existingReview.rating} trên 5 sao`}
                >
                  {STARS.map((star) => (
                    <span
                      key={star}
                      aria-hidden="true"
                      className={cn(
                        'material-symbols-outlined text-2xl',
                        star <= existingReview.rating ? 'text-[#FE6807]' : 'text-[#D4D4D8]',
                      )}
                      style={
                        star <= existingReview.rating
                          ? { fontVariationSettings: "'FILL' 1" }
                          : undefined
                      }
                    >
                      star
                    </span>
                  ))}
                </div>
                <span className="text-sm font-bold text-[#AD4300]">
                  {existingReview.rating} / 5
                </span>
                {RATING_LABELS[existingReview.rating] && (
                  <span className="text-xs font-medium text-[#62626C]">
                    ({RATING_LABELS[existingReview.rating]})
                  </span>
                )}
              </div>

              <div className="rounded-lg border border-[#E5E5E9] bg-[#FAFAF9] p-4">
                <p className="whitespace-pre-line text-sm leading-relaxed text-[#09080E]">
                  {existingReview.reviewContent || '—'}
                </p>
              </div>
            </section>
          ) : data?.canReview ? (
            /* Trạng thái 2: Được phép đánh giá */
            <ReviewForm orderId={orderId} counterpart={counterpart} />
          ) : (
            /* Trạng thái 3: Không được phép đánh giá */
            <section className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-6 py-12 text-center">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-4xl text-[#854D0E]"
              >
                info
              </span>
              <h2 className="text-base font-bold text-[#854D0E]">
                Không thể gửi đánh giá cho đơn hàng này
              </h2>
              <p className="max-w-lg text-sm text-[#854D0E]">
                {data?.reason || 'Đơn hàng hiện chưa đủ điều kiện để thực hiện đánh giá.'}
              </p>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
