import { useState } from 'react';

import { Button } from '@/components/ui/button/button';
import { getErrorMessage } from '@/lib/api-client';

import { useReportAuction } from '../api/report-api';

const REPORT_REASONS = [
  'Nghi ngờ thông đồng dìm giá / thổi giá ảo (Shill Bidding)',
  'Thông tin tài sản sai lệch, chứng thư giám định giả mạo',
  'Tài sản đang có tranh chấp quyền sở hữu',
  'Đấu giá viên / người bán vi phạm quy chế',
  'Sử dụng công cụ bot can thiệp hệ thống',
  'Hành vi cản trở người khác tham gia đấu giá',
];

export const ReportAuctionModal = ({ auction, open, onClose }) => {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [reportContent, setReportContent] = useState('');

  const reportMutation = useReportAuction({
    onSuccess: () => {
      setReportContent('');
      onClose?.();
    },
  });

  if (!open || !auction) return null;

  const product = auction.product || {};
  const seller = product.seller || {};

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reportContent.trim()) return;
    reportMutation.mutate({
      auctionId: auction.auctionId,
      reason,
      reportContent: reportContent.trim(),
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bid10-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#E5E5E9] bg-white shadow-2xl">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#B91C1C] via-[#FE6807] to-[#B91C1C]" />
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="flex items-start justify-between gap-3 border-b border-[#E5E5E9] pb-3">
            <div className="flex items-start gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#B91C1C]">
                <span className="material-symbols-outlined">warning</span>
              </div>
              <div>
                <h2 id="bid10-title" className="text-lg font-bold text-[#09080E]">
                  Báo cáo vi phạm phiên đấu giá
                </h2>
                <p className="text-xs text-[#62626C]">
                  Gửi báo cáo trực tiếp đến Ban Thanh tra &amp; Giám sát AuctionHub.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-[#62626C] hover:bg-[#F7F7F5]"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div className="rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] p-3.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="rounded bg-[#09080E] px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                LÔ #AUC-{auction.auctionId}
              </span>
              <span className="font-semibold text-[#62626C]">{auction.status}</span>
            </div>
            <p className="mt-1.5 text-sm font-bold text-[#09080E]">
              {product.productName || `Phiên đấu giá #AUC-${auction.auctionId}`}
            </p>
            {seller.fullName && (
              <p className="mt-0.5 text-[#62626C]">
                Người bán: <strong className="text-[#09080E]">{seller.fullName}</strong> (SEL-
                {seller.sellerId})
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="report-reason"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#09080E]"
            >
              Hành vi vi phạm <span className="text-[#B91C1C]">*</span>
            </label>
            <select
              id="report-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#E5E5E9] bg-white px-3 text-sm text-[#09080E] focus:border-[#09080E] focus:outline-none"
            >
              {REPORT_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="report-content"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#09080E]"
            >
              Mô tả chi tiết vi phạm <span className="text-[#B91C1C]">*</span>
            </label>
            <textarea
              id="report-content"
              rows={4}
              required
              value={reportContent}
              onChange={(e) => setReportContent(e.target.value)}
              placeholder="Mô tả rõ dấu hiệu bất thường, thời điểm hoặc bằng chứng liên quan..."
              className="w-full rounded-lg border border-[#E5E5E9] bg-white p-3 text-sm text-[#09080E] focus:border-[#09080E] focus:outline-none"
            />
          </div>

          {reportMutation.isError && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
              {getErrorMessage(reportMutation.error)}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-[#E5E5E9] pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={reportMutation.isPending}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              isLoading={reportMutation.isPending}
              disabled={!reportContent.trim()}
            >
              Gửi báo cáo
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
