import { Link } from 'react-router';

import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useRefundDetail } from '@/features/refunds/api/get-refund';
import { getRefundStatusMeta } from '@/features/refunds/utils/refund-meta';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

export const RefundDetailPanel = ({ refundId, onClose }) => {
  const refundQuery = useRefundDetail({ refundId });
  const item = refundQuery.data;
  const statusMeta = getRefundStatusMeta(item?.status);

  return (
    <aside
      aria-label="Chi tiết khoản hoàn tiền"
      className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-[0_1px_2px_rgba(9,8,14,0.04)]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#E5E5E9] pb-4">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="material-symbols-outlined text-[22px] text-[#FE6807]"
          >
            account_balance
          </span>
          <h2 className="text-base font-bold text-[#09080E]">
            Chi tiết hoàn tiền {refundId ? `#REF-${refundId}` : ''}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng chi tiết hoàn tiền"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E9] bg-white text-[#62626C] transition-colors hover:bg-[#F7F7F5] hover:text-[#09080E]"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
            close
          </span>
        </button>
      </div>

      {refundQuery.isLoading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-12">
          <Spinner size="md" />
          <p className="text-xs text-[#62626C]">Đang tải chi tiết hoàn tiền...</p>
        </div>
      ) : refundQuery.isError ? (
        <div className="mt-4 flex flex-col items-center justify-center gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-8 text-center">
          <span aria-hidden="true" className="material-symbols-outlined text-3xl text-[#B91C1C]">
            error
          </span>
          <p className="text-xs font-semibold text-[#B91C1C]">
            Không thể tải thông tin chi tiết khoản hoàn tiền.
          </p>
          <button
            type="button"
            onClick={() => refundQuery.refetch()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#09080E] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#2f3039]"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-base">
              refresh
            </span>
            Thử lại
          </button>
        </div>
      ) : !item ? (
        <p className="py-8 text-center text-xs text-[#62626C]">Không tìm thấy dữ liệu hoàn tiền.</p>
      ) : (
        <div className="mt-5 space-y-5">
          {/* 4 KPI đối soát tài chính */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3.5">
              <div className="text-[11px] font-medium text-[#62626C]">Số tiền yêu cầu</div>
              <div className="mt-1 text-base font-bold text-[#09080E]">
                {formatCurrency(item.requestedAmount)}
              </div>
            </div>

            <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3.5">
              <div className="text-[11px] font-medium text-[#62626C]">Đã duyệt chi</div>
              <div className="mt-1 text-base font-bold text-[#09080E]">
                {formatCurrency(item.approvedAmount)}
              </div>
            </div>

            <div className="rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3.5">
              <div className="text-[11px] font-medium text-[#166534]">Thực hoàn</div>
              <div className="mt-1 text-base font-bold text-[#166534]">
                {formatCurrency(item.refundedAmount)}
              </div>
            </div>

            <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3.5">
              <div className="text-[11px] font-medium text-[#62626C]">Trạng thái</div>
              <div className="mt-1.5">
                {statusMeta ? (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                      statusMeta.badgeClass,
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn('h-1.5 w-1.5 rounded-full', statusMeta.dotClass)}
                    />
                    {statusMeta.label}
                  </span>
                ) : (
                  <span className="text-sm font-semibold text-[#62626C]">—</span>
                )}
              </div>
            </div>
          </div>

          {/* Thông tin chi tiết giao dịch */}
          <div className="space-y-2.5 rounded-lg border border-[#E5E5E9] bg-[#FAFAF9] p-4 text-xs">
            <div className="flex items-center justify-between gap-2 border-b border-[#E5E5E9]/70 pb-2">
              <span className="text-[#62626C]">Mã hoàn tiền</span>
              <span className="font-bold text-[#09080E]">
                {item.refundId != null ? `#REF-${item.refundId}` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 border-b border-[#E5E5E9]/70 pb-2">
              <span className="text-[#62626C]">Mã thanh toán</span>
              <span className="font-semibold text-[#09080E]">
                {item.paymentId != null ? `#PAY-${item.paymentId}` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 border-b border-[#E5E5E9]/70 pb-2">
              <span className="text-[#62626C]">Mã đơn hàng</span>
              <span className="font-semibold text-[#09080E]">
                {item.orderId != null ? `#ORD-${item.orderId}` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 border-b border-[#E5E5E9]/70 pb-2">
              <span className="text-[#62626C]">Mã phiên đấu giá</span>
              {item.auctionId != null ? (
                <Link
                  to={paths.auction.getHref(item.auctionId)}
                  className="font-semibold text-[#AD4300] hover:underline"
                >
                  #AUC-{item.auctionId}
                </Link>
              ) : (
                <span className="font-semibold text-[#62626C]">—</span>
              )}
            </div>
            <div className="flex items-start justify-between gap-3 border-b border-[#E5E5E9]/70 pb-2">
              <span className="shrink-0 text-[#62626C]">Sản phẩm</span>
              <span className="text-right font-semibold text-[#09080E]">
                {item.productInformation || '—'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#62626C]">Ngày tạo</span>
              <span className="font-medium text-[#09080E]">{formatDateTime(item.createdAt)}</span>
            </div>
          </div>

          {/* Lý do hoàn tiền */}
          <div className="rounded-lg border border-[#E5E5E9] border-l-4 border-l-[#FE6807] bg-[#F7F7F5] p-4">
            <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
              Lý do / Ghi chú hoàn tiền
            </div>
            <p className="text-xs leading-relaxed text-[#09080E]">{item.reason || '—'}</p>
          </div>

          {/* Hỗ trợ liên quan */}
          <div className="border-t border-[#E5E5E9] pt-4">
            <Link
              to={paths.app.complaintNew.getHref({
                orderId: item.orderId,
                auctionId: item.auctionId,
              })}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#E5E5E9] bg-white px-4 text-xs font-semibold text-[#AD4300] transition-colors hover:border-[#FE6807]/50 hover:bg-[#FFF8F5]"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
                support_agent
              </span>
              <span>Cần hỗ trợ? Gửi khiếu nại liên quan</span>
            </Link>
          </div>
        </div>
      )}
    </aside>
  );
};
