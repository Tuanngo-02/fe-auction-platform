import { ConfirmDialog } from '@/components/ui/dialog/confirm-dialog';
import { useDeleteSellerAuction } from '@/features/seller-auctions/api/delete-seller-auction';
import { AuctionStatusBadge } from '@/features/seller-auctions/components/auction-status-badge';
import { getErrorMessage } from '@/lib/api-client';
import { formatCurrency } from '@/utils/format';

export const DeleteAuctionDialog = ({ auction, isOpen, onClose, onDeleted }) => {
  const deleteMutation = useDeleteSellerAuction({
    mutationConfig: {
      onSuccess: () => {
        onClose?.();
        onDeleted?.();
      },
    },
  });

  const handleConfirm = () => {
    if (!auction?.auctionId) return;
    deleteMutation.mutate(auction.auctionId);
  };

  const productTitle =
    auction?.productInformation ||
    auction?.product?.productInformation ||
    `Phiên đấu giá #AUC-${auction?.auctionId}`;
  const thumbnail = auction?.thumbnailUrl || auction?.product?.images?.[0]?.imageUrl || null;

  return (
    <ConfirmDialog
      isOpen={isOpen && Boolean(auction)}
      onClose={() => {
        deleteMutation.reset();
        onClose?.();
      }}
      onConfirm={handleConfirm}
      title="Xác nhận xóa phiên đấu giá nháp"
      description="Bạn có chắc chắn muốn xóa phiên đấu giá nháp này? Hành động này không thể hoàn tác."
      confirmText="Xác nhận xóa phiên"
      cancelText="Hủy bỏ"
      variant="danger"
      icon="delete"
      isLoading={deleteMutation.isPending}
    >
      {auction && (
        <div className="flex items-center gap-3.5 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3">
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={productTitle}
              className="h-14 w-14 shrink-0 rounded-md border border-[#E5E5E9] object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border border-[#E5E5E9] bg-white text-[#62626C]">
              <span aria-hidden="true" className="material-symbols-outlined text-2xl">
                gavel
              </span>
            </div>
          )}
          <div className="flex min-w-0 flex-col">
            <p className="line-clamp-2 text-sm font-bold text-[#09080E]">{productTitle}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#62626C]">
              <span className="font-mono font-semibold">#AUC-{auction.auctionId}</span>
              <span>•</span>
              <span>Khởi điểm: {formatCurrency(auction.startingPrice)}</span>
            </div>
            {auction.status && (
              <div className="mt-1.5">
                <AuctionStatusBadge status={auction.status} />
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
          Lưu ý: Chỉ phiên ở trạng thái bản nháp mới có thể xóa. Sau khi xóa, cấu hình giá và lịch
          trình của phiên sẽ bị xóa vĩnh viễn.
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
