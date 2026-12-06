import { ConfirmDialog } from '@/components/ui/dialog/confirm-dialog';
import { useDeleteSellerProduct } from '@/features/seller-products/api/delete-seller-product';
import { ApprovalStatusBadge } from '@/features/seller-products/components/product-status-badge';
import { getErrorMessage } from '@/lib/api-client';

export const DeleteProductDialog = ({ product, isOpen, onClose, onDeleted }) => {
  const deleteMutation = useDeleteSellerProduct({
    mutationConfig: {
      onSuccess: () => {
        onClose?.();
        onDeleted?.();
      },
    },
  });

  const handleConfirm = () => {
    if (!product?.productId) return;
    deleteMutation.mutate(product.productId);
  };

  const thumbnail = product?.thumbnailUrl || product?.images?.[0]?.imageUrl || null;

  return (
    <ConfirmDialog
      isOpen={isOpen && Boolean(product)}
      onClose={() => {
        deleteMutation.reset();
        onClose?.();
      }}
      onConfirm={handleConfirm}
      title="Xác nhận xóa sản phẩm"
      description="Bạn có chắc chắn muốn xóa sản phẩm này khỏi danh mục của mình? Hành động này không thể hoàn tác."
      confirmText="Xác nhận xóa sản phẩm"
      cancelText="Hủy bỏ"
      variant="danger"
      icon="delete"
      isLoading={deleteMutation.isPending}
    >
      {product && (
        <div className="flex items-center gap-3.5 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3">
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={product.productInformation || `Sản phẩm #${product.productId}`}
              className="h-14 w-14 shrink-0 rounded-md border border-[#E5E5E9] object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border border-[#E5E5E9] bg-white text-[#62626C]">
              <span aria-hidden="true" className="material-symbols-outlined text-2xl">
                image
              </span>
            </div>
          )}
          <div className="flex min-w-0 flex-col">
            <p className="line-clamp-2 text-sm font-bold text-[#09080E]">
              {product.productName || product.productInformation}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#62626C]">
              <span className="font-mono font-semibold">#PRD-{product.productId}</span>
              {product.categoryName && (
                <>
                  <span>•</span>
                  <span>{product.categoryName}</span>
                </>
              )}
            </div>
            {product.approvalStatus && (
              <div className="mt-1.5">
                <ApprovalStatusBadge status={product.approvalStatus} />
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex items-start gap-2 rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">
        <span aria-hidden="true" className="material-symbols-outlined mt-0.5 shrink-0 text-base">
          warning
        </span>
        <span>
          Lưu ý: Sản phẩm chỉ có thể xóa khi chưa gắn vào phiên đấu giá. Sau khi xóa, toàn bộ thông
          tin và hình ảnh của sản phẩm sẽ bị xóa vĩnh viễn.
        </span>
      </div>

      {deleteMutation.isError && (
        <p
          role="alert"
          className="rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] p-3 text-xs font-medium text-[#93000a]"
        >
          {getErrorMessage(deleteMutation.error)}
        </p>
      )}
    </ConfirmDialog>
  );
};
