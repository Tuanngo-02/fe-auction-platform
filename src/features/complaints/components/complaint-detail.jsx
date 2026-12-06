import { Link } from 'react-router';

import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { APP_COMPLAINT_LINKS } from '@/features/complaints/utils/complaint-links';
import { useComplaintDetail } from '@/features/complaints/api/get-complaint';
import { ComplaintStatusBadge } from '@/features/complaints/components/complaints-list';
import { getComplaintTypeLabel } from '@/features/complaints/utils/complaint-meta';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

const buildTimeline = (data) => {
  const responses = (data?.responses || []).map((item) => ({ ...item, kind: 'RESPONSE' }));
  const requests = (data?.evidenceRequests || []).map((item) => ({ ...item, kind: 'EVIDENCE' }));
  return [...responses, ...requests].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
};

const InfoRow = ({ label, children }) => (
  <div className="flex justify-between gap-4 border-b border-[#F4F4F2] py-2.5 text-sm last:border-0">
    <span className="text-[#62626C]">{label}</span>
    <span className="text-right font-medium text-[#09080E]">{children}</span>
  </div>
);

export const ComplaintDetail = ({
  complaintId,
  links = APP_COMPLAINT_LINKS,
  showReviewLink = true,
}) => {
  const query = useComplaintDetail({ complaintId });

  if (query.isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  if (query.isError || !query.data) {
    const status = query.error?.response?.status;
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#ffdad6] bg-[#fff8f7] p-8 text-center">
        <p className="font-semibold text-[#93000a]">
          {status === 403
            ? 'Bạn không có quyền xem khiếu nại này.'
            : status === 404
              ? 'Không tìm thấy khiếu nại.'
              : 'Không tải được chi tiết khiếu nại.'}
        </p>
        <Link to={links.list()} className="mt-4 inline-block text-sm font-semibold text-[#FE6807]">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  const data = query.data;
  const timeline = buildTimeline(data);

  return (
    <div className="mx-auto w-full max-w-[1200px] py-2">
      <nav className="mb-3 flex items-center gap-1 text-xs font-medium text-[#62626C]">
        <Link to={links.list()} className="hover:text-[#FE6807]">
          Khiếu nại của tôi
        </Link>
        <span className="material-symbols-outlined text-sm">chevron_right</span>
        <span className="text-[#09080E]">#KN-{data.complaintId}</span>
      </nav>

      <div className="flex flex-col justify-between gap-3 border-b border-[#E5E5E9] pb-6 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
              Khiếu nại #KN-{data.complaintId}
            </h1>
            <ComplaintStatusBadge status={data.status} />
          </div>
          <p className="mt-1 text-sm text-[#62626C]">Gửi lúc {formatDateTime(data.createdAt)}</p>
        </div>
        <Link
          to={links.list()}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold text-[#09080E]"
        >
          <span className="material-symbols-outlined text-lg">arrow_back</span>
          Quay lại danh sách
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-[#E5E5E9] bg-white p-6 shadow-xs">
            <h2 className="mb-3 text-base font-bold text-[#09080E]">Nội dung khiếu nại</h2>
            <p className="whitespace-pre-line text-sm leading-6 text-[#09080E]">
              {data.complaintContent}
            </p>
          </section>

          <section className="rounded-2xl border border-[#E5E5E9] bg-white p-6 shadow-xs">
            <h2 className="mb-4 text-base font-bold text-[#09080E]">Tiến trình xử lý</h2>
            <ol className="relative space-y-5 border-l-2 border-[#E5E5E9] pl-6">
              <li className="relative">
                <span className="absolute -left-[31px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#09080E]" />
                <p className="text-sm font-semibold text-[#09080E]">Bạn đã gửi khiếu nại</p>
                <p className="text-xs text-[#62626C]">{formatDateTime(data.createdAt)}</p>
              </li>
              {data.supportAdminAssigned && (
                <li className="relative">
                  <span className="absolute -left-[31px] top-0.5 h-4 w-4 rounded-full bg-[#FE6807]" />
                  <p className="text-sm font-semibold text-[#09080E]">
                    Bộ phận hỗ trợ đã tiếp nhận
                  </p>
                </li>
              )}
              {timeline.map((item) => (
                <li key={`${item.kind}-${item.notificationId}`} className="relative">
                  <span
                    className={cn(
                      'absolute -left-[31px] top-0.5 h-4 w-4 rounded-full',
                      item.kind === 'EVIDENCE' ? 'bg-[#D97706]' : 'bg-[#2563EB]',
                    )}
                  />
                  <p className="text-xs font-bold uppercase tracking-wide text-[#62626C]">
                    {item.kind === 'EVIDENCE' ? 'Yêu cầu bổ sung bằng chứng' : 'Phản hồi từ hỗ trợ'}
                  </p>
                  <p className="mt-1 rounded-lg bg-[#F7F7F5] p-3 text-sm text-[#09080E]">
                    {item.content}
                  </p>
                  <p className="mt-1 text-xs text-[#62626C]">{formatDateTime(item.createdAt)}</p>
                </li>
              ))}
              {data.dispute && (
                <li className="relative">
                  <span className="absolute -left-[31px] top-0.5 h-4 w-4 rounded-full bg-[#166534]" />
                  <p className="text-xs font-bold uppercase tracking-wide text-[#166534]">
                    Kết quả giải quyết
                  </p>
                  <p className="mt-1 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-sm text-[#09080E]">
                    {data.dispute.resolution || '—'}
                  </p>
                  <p className="mt-1 text-xs text-[#62626C]">
                    {formatDateTime(data.dispute.createdAt)}
                  </p>
                </li>
              )}
            </ol>
            {timeline.length === 0 && !data.dispute && (
              <p className="mt-4 text-sm text-[#62626C]">
                Chưa có phản hồi từ bộ phận hỗ trợ. Bạn sẽ nhận thông báo khi có cập nhật.
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-[#E5E5E9] bg-white p-6 shadow-xs">
            <h2 className="mb-2 text-base font-bold text-[#09080E]">Thông tin vụ việc</h2>
            <InfoRow label="Loại khiếu nại">{getComplaintTypeLabel(data.complaintType)}</InfoRow>
            <InfoRow label="Đơn hàng">{data.orderId ? `#ORD-${data.orderId}` : '—'}</InfoRow>
            <InfoRow label="Phiên đấu giá">
              {data.auctionId ? (
                <Link
                  to={paths.auction.getHref(data.auctionId)}
                  className="text-[#FE6807] hover:underline"
                >
                  #AUC-{data.auctionId}
                </Link>
              ) : (
                '—'
              )}
            </InfoRow>
            <InfoRow label="Người phụ trách">
              {data.supportAdminAssigned ? 'Đã phân công' : 'Chưa tiếp nhận'}
            </InfoRow>
          </section>
          {showReviewLink && data.orderId && (
            <Link
              to={paths.app.orderReview.getHref(data.orderId)}
              className="flex items-center justify-between rounded-2xl border border-[#E5E5E9] bg-white p-4 text-sm font-semibold text-[#09080E] hover:border-[#FE6807]/50"
            >
              Đánh giá giao dịch đơn #ORD-{data.orderId}
              <span className="material-symbols-outlined text-lg">arrow_forward</span>
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
};
