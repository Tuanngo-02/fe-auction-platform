import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useId } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/ui/button/button';
import { useResubmitSellerProduct } from '@/features/seller-products/api/resubmit-seller-product';
import { ApprovalStatusBadge } from '@/features/seller-products/components/product-status-badge';
import { resubmitSellerProductSchema } from '@/features/seller-products/components/product-schemas';
import { getErrorMessage } from '@/lib/api-client';
import { formatDateTime } from '@/utils/format';

const ResubmitProductFormContent = ({ product, onClose, onResubmitted }) => {
  const titleId = useId();
  const noteId = useId();

  const resubmitMutation = useResubmitSellerProduct({
    mutationConfig: {
      onSuccess: () => {
        onClose?.();
        onResubmitted?.();
      },
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resubmitSellerProductSchema),
    defaultValues: { note: '' },
  });

  const noteValue = useWatch({ control, name: 'note' }) || '';

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !resubmitMutation.isPending) {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [resubmitMutation.isPending, onClose]);

  const onSubmit = (values) => {
    resubmitMutation.mutate({
      productId: product.productId,
      note: values.note || undefined,
    });
  };

  const thumbnail = product.images?.[0]?.imageUrl || product.thumbnailUrl || null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09080E]/50 p-4 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget && !resubmitMutation.isPending) {
          onClose?.();
        }
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-[680px] flex-col overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-2xl">
        {/* Header */}
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E5E5E9] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#854D0E]/30 bg-[#FFFBEB] text-[#854D0E]">
              <span aria-hidden="true" className="material-symbols-outlined text-xl">
                published_with_changes
              </span>
            </div>
            <div>
              <h2 id={titleId} className="text-base font-bold text-[#09080E]">
                Gửi lại kiểm duyệt sản phẩm #PRD-{product.productId}
              </h2>
              <p className="text-xs text-[#62626C]">
                Nhập ghi chú giải trình các nội dung đã chỉnh sửa hoặc bổ sung cho ban kiểm duyệt
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Đóng cửa sổ"
            disabled={resubmitMutation.isPending}
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#62626C] transition-colors hover:bg-[#F4F4F2] hover:text-[#09080E] disabled:opacity-50"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-xl">
              close
            </span>
          </button>
        </header>

        {/* Body */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto p-6">
            {/* Product mini card */}
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] p-3.5">
              <div className="flex min-w-0 items-center gap-3.5">
                {thumbnail ? (
                  <img
                    src={thumbnail}
                    alt={product.productName || product.productInformation}
                    className="h-14 w-14 shrink-0 rounded-lg border border-[#E5E5E9] bg-white object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E9] bg-white text-[#62626C]">
                    <span aria-hidden="true" className="material-symbols-outlined text-2xl">
                      image
                    </span>
                  </div>
                )}
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm font-bold text-[#09080E]">
                    {product.productName || product.productInformation}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#62626C]">
                    <span>{product.categoryName || '—'}</span>
                    <span>•</span>
                    <span className="font-mono font-semibold text-[#09080E]">
                      #PRD-{product.productId}
                    </span>
                  </div>
                </div>
              </div>
              <div className="shrink-0">
                <ApprovalStatusBadge status={product.approvalStatus} />
              </div>
            </div>

            {/* Latest moderation note if available */}
            {product.latestModeration?.reason && (
              <div className="space-y-1.5 rounded-lg border border-[#854D0E]/30 bg-[#FFFBEB] p-4 text-[#854D0E]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <span aria-hidden="true" className="material-symbols-outlined text-lg">
                      verified_user
                    </span>
                    <span>Phản hồi gần nhất từ Ban kiểm duyệt</span>
                  </div>
                  {product.latestModeration.decidedAt && (
                    <span className="text-[11px]">
                      {formatDateTime(product.latestModeration.decidedAt)}
                    </span>
                  )}
                </div>
                <p className="pl-7 text-sm leading-relaxed">{product.latestModeration.reason}</p>
              </div>
            )}

            {/* Note textarea */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor={noteId} className="text-sm font-bold text-[#09080E]">
                  Ghi chú gửi lại kiểm duyệt{' '}
                  <span className="font-normal text-[#62626C]">(không bắt buộc)</span>
                </label>
                <span className="text-xs text-[#62626C]">{noteValue.length}/500 ký tự</span>
              </div>
              <textarea
                id={noteId}
                rows={4}
                placeholder="Mô tả rõ các ảnh hoặc thông tin bạn đã cập nhật, bổ sung theo yêu cầu của ban kiểm duyệt..."
                className="w-full rounded-lg border border-[#E5E5E9] bg-white p-3 text-sm leading-relaxed text-[#09080E] placeholder:text-[#9E9EA7] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
                {...register('note')}
              />
              {errors.note && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {errors.note.message}
                </p>
              )}
            </div>

            {resubmitMutation.isError && (
              <p
                role="alert"
                className="rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] p-3 text-xs font-medium text-[#93000a]"
              >
                {getErrorMessage(resubmitMutation.error)}
              </p>
            )}
          </div>

          {/* Footer */}
          <footer className="flex shrink-0 items-center justify-end gap-3 border-t border-[#E5E5E9] bg-[#F7F7F5] px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={resubmitMutation.isPending}
            >
              Đóng / Hủy
            </Button>
            <Button type="submit" isLoading={resubmitMutation.isPending}>
              <span aria-hidden="true" className="material-symbols-outlined text-lg">
                send
              </span>
              <span>Xác nhận gửi lại kiểm duyệt</span>
            </Button>
          </footer>
        </form>
      </div>
    </div>
  );
};

export const ResubmitProductDialog = ({ product, isOpen, onClose, onResubmitted }) => {
  if (!isOpen || !product) return null;
  return (
    <ResubmitProductFormContent product={product} onClose={onClose} onResubmitted={onResubmitted} />
  );
};
