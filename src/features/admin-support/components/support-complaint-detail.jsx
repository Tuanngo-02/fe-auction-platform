import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import {
  useAssignComplaint,
  useRequestEvidence,
  useResolveComplaint,
  useSendComplaintResponse,
  useSupportComplaint,
} from '@/features/admin-support/api/admin-support';
import { ComplaintStatusBadge } from '@/features/admin-support/components/complaint-status-badge';
import { SupportMessageDialog } from '@/features/admin-support/components/support-message-dialog';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

const Row = ({ label, children }) => (
  <div className="flex justify-between gap-4 border-b border-[#F4F4F2] py-2 text-sm last:border-0">
    <span className="text-[#62626C]">{label}</span>
    <span className="text-right font-medium text-[#09080E]">{children}</span>
  </div>
);

const Section = ({ title, children }) => (
  <section className="rounded-2xl border border-[#E5E5E9] bg-white p-5 shadow-xs">
    <h2 className="mb-3 text-base font-bold text-[#09080E]">{title}</h2>
    {children}
  </section>
);

export const SupportComplaintDetail = ({ complaintId }) => {
  const query = useSupportComplaint(complaintId);
  const assign = useAssignComplaint();
  const requestEvidence = useRequestEvidence();
  const respond = useSendComplaintResponse();
  const resolve = useResolveComplaint();
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);

  if (query.isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }
  if (query.isError || !query.data) {
    return (
      <div className="rounded-xl border border-[#ffdad6] bg-[#fff8f7] p-6 text-center text-sm text-[#93000a]">
        {query.error?.response?.status === 404
          ? 'Không tìm thấy khiếu nại.'
          : 'Không tải được chi tiết khiếu nại.'}
      </div>
    );
  }

  const c = query.data;
  const resolved = c.status === 'RESOLVED';
  const assigned = Boolean(c.supportAdmin);
  const recipients = [
    c.requester?.userId && {
      userId: c.requester.userId,
      label: `${c.requester.fullName} (người gửi khiếu nại)`,
    },
    c.counterpart && {
      userId: c.counterpart.userId,
      label: `${c.counterpart.fullName} (${c.counterpart.role === 'SELLER' ? 'người bán' : 'người mua'})`,
    },
  ].filter(Boolean);
  const timeline = [
    ...(c.responses || []).map((r) => ({ ...r, kind: 'RESPONSE' })),
    ...(c.evidenceRequests || []).map((r) => ({ ...r, kind: 'EVIDENCE' })),
  ].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1 text-xs font-medium text-[#62626C]">
        <Link to={paths.adminPortal.supportComplaints.getHref()} className="hover:text-[#FE6807]">
          Tiếp nhận khiếu nại
        </Link>
        <span aria-hidden="true" className="material-symbols-outlined text-sm">
          chevron_right
        </span>
        <span className="text-[#09080E]">#KN-{c.complaintId}</span>
      </nav>

      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-6 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold">Chi tiết & xử lý khiếu nại #KN-{c.complaintId}</h1>
            <ComplaintStatusBadge status={c.status} />
          </div>
          <p className="mt-1 text-sm text-[#62626C]">Gửi lúc {formatDateTime(c.createdAt)}</p>
        </div>
        {!resolved && (
          <div className="flex flex-wrap gap-2">
            {!assigned ? (
              <Button
                isLoading={assign.isPending}
                onClick={() => assign.mutate({ complaintId: c.complaintId })}
              >
                Tiếp nhận khiếu nại
              </Button>
            ) : (
              <>
                <Button variant="outline" onClick={() => setDialog('evidence')}>
                  Yêu cầu bổ sung bằng chứng
                </Button>
                <Button variant="outline" onClick={() => setDialog('response')}>
                  Gửi phản hồi
                </Button>
                <Button onClick={() => setDialog('resolve')}>Đóng khiếu nại</Button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Section title="Nội dung khiếu nại">
            <p className="whitespace-pre-line text-sm leading-6">{c.complaintContent}</p>
          </Section>
          <Section title="Tiến trình xử lý">
            {timeline.length === 0 && !c.dispute ? (
              <p className="text-sm text-[#62626C]">Chưa có phản hồi hoặc yêu cầu bổ sung.</p>
            ) : (
              <ol className="space-y-4 border-l-2 border-[#E5E5E9] pl-5">
                {timeline.map((item) => (
                  <li key={`${item.kind}-${item.notificationId}`} className="relative">
                    <span
                      className={cn(
                        'absolute -left-[27px] top-1 h-3.5 w-3.5 rounded-full',
                        item.kind === 'EVIDENCE' ? 'bg-[#6D28D9]' : 'bg-[#2563EB]',
                      )}
                    />
                    <p className="text-xs font-bold uppercase tracking-wide text-[#62626C]">
                      {item.kind === 'EVIDENCE' ? 'Yêu cầu bổ sung bằng chứng' : 'Phản hồi'} →{' '}
                      {item.recipientName || `#${item.recipientId}`}
                      {item.isRead && (
                        <span className="ml-2 normal-case text-[#166534]">· đã xem</span>
                      )}
                    </p>
                    <p className="mt-1 rounded-lg bg-[#F7F7F5] p-3 text-sm">{item.content}</p>
                    <p className="mt-1 text-xs text-[#62626C]">{formatDateTime(item.createdAt)}</p>
                  </li>
                ))}
                {c.dispute && (
                  <li className="relative">
                    <span className="absolute -left-[27px] top-1 h-3.5 w-3.5 rounded-full bg-[#166534]" />
                    <p className="text-xs font-bold uppercase tracking-wide text-[#166534]">
                      Kết quả giải quyết · {c.dispute.supportAdminName}
                    </p>
                    <p className="mt-1 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-sm">
                      {c.dispute.resolution}
                    </p>
                    <p className="mt-1 text-xs text-[#62626C]">
                      {formatDateTime(c.dispute.createdAt)}
                    </p>
                  </li>
                )}
              </ol>
            )}
          </Section>
        </div>
        <aside className="space-y-6">
          <Section title="Người gửi">
            <Row label="Họ tên">{c.requester?.fullName || '—'}</Row>
            <Row label="Email">{c.requester?.email || '—'}</Row>
            <Row label="Điện thoại">{c.requester?.phone || '—'}</Row>
          </Section>
          <Section title="Thông tin vụ việc">
            <Row label="Người phụ trách">{c.supportAdmin?.fullName || 'Chưa tiếp nhận'}</Row>
            <Row label="Bên liên quan">
              {c.counterpart
                ? `${c.counterpart.fullName} (${c.counterpart.role === 'SELLER' ? 'Người bán' : 'Người mua'})`
                : '—'}
            </Row>
            <Row label="Phiên đấu giá">
              {c.auction ? `#AUC-${c.auction.auctionId} · ${c.auction.status}` : '—'}
            </Row>
            <Row label="Đơn hàng">
              {c.order ? `#ORD-${c.order.orderId} · ${c.order.orderStatus}` : '—'}
            </Row>
            <Row label="Giá thắng">
              {c.order?.winningPrice ? formatCurrency(c.order.winningPrice) : '—'}
            </Row>
          </Section>
          {c.auction?.productInformation && (
            <Section title="Sản phẩm">
              <p className="text-sm">{c.auction.productInformation}</p>
            </Section>
          )}
        </aside>
      </div>

      <SupportMessageDialog
        key={`evidence-${dialog === 'evidence'}`}
        isOpen={dialog === 'evidence'}
        onClose={close}
        title="Yêu cầu bổ sung bằng chứng"
        description="Người nhận sẽ thấy yêu cầu trong trang chi tiết khiếu nại và trung tâm thông báo."
        confirmText="Gửi yêu cầu"
        variant="warning"
        icon="assignment_late"
        label="Nội dung yêu cầu"
        recipients={recipients}
        isLoading={requestEvidence.isPending}
        onSubmit={(payload) =>
          requestEvidence.mutate({ complaintId: c.complaintId, ...payload }, { onSuccess: close })
        }
      />
      <SupportMessageDialog
        key={`response-${dialog === 'response'}`}
        isOpen={dialog === 'response'}
        onClose={close}
        title="Gửi phản hồi xử lý"
        description="Phản hồi được gửi dưới dạng thông báo tới người nhận đã chọn."
        confirmText="Gửi phản hồi"
        label="Nội dung phản hồi"
        recipients={recipients}
        showQuickReplies
        isLoading={respond.isPending}
        onSubmit={(payload) =>
          respond.mutate({ complaintId: c.complaintId, ...payload }, { onSuccess: close })
        }
      />
      <SupportMessageDialog
        key={`resolve-${dialog === 'resolve'}`}
        isOpen={dialog === 'resolve'}
        onClose={close}
        title="Đóng khiếu nại"
        description="Ghi kết quả xử lý cuối cùng. Người gửi khiếu nại sẽ nhận được thông báo."
        confirmText="Đóng khiếu nại"
        icon="task_alt"
        label="Kết quả xử lý"
        isLoading={resolve.isPending}
        onSubmit={({ content }) =>
          resolve.mutate(
            { complaintId: c.complaintId, resolutionNote: content },
            { onSuccess: close },
          )
        }
      />
    </div>
  );
};
