import { useState } from 'react';
import { Link } from 'react-router';

import { Spinner } from '@/components/ui/spinner/spinner';
import { APP_COMPLAINT_LINKS } from '@/features/complaints/utils/complaint-links';
import { useComplaintsList } from '@/features/complaints/api/get-complaints';
import {
  COMPLAINT_STATUSES,
  getComplaintStatusMeta,
} from '@/features/complaints/utils/complaint-meta';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

const PAGE_SIZE = 10;

const TABS = [{ value: '', label: 'Tất cả' }, ...COMPLAINT_STATUSES];

export const ComplaintStatusBadge = ({ status }) => {
  const meta = getComplaintStatusMeta(status);
  if (!meta) return <span className="text-xs text-[#62626C]">—</span>;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide',
        meta.badgeClass,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', meta.dotClass)} />
      {meta.label}
    </span>
  );
};

export const ComplaintsList = ({ links = APP_COMPLAINT_LINKS }) => {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);

  const query = useComplaintsList({ filters: { status, page, size: PAGE_SIZE } });
  const items = query.data?.items || [];
  const totalElements = query.data?.totalElements ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalElements / PAGE_SIZE));

  return (
    <div className="mx-auto w-full max-w-[1200px] py-2">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-6 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
            Danh sách khiếu nại của tôi
          </h1>
          <p className="mt-1 text-sm text-[#62626C]">
            Theo dõi tiến độ xử lý và phản hồi từ bộ phận hỗ trợ.
          </p>
        </div>
        <Link
          to={links.create()}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#FE6807] px-4 text-sm font-semibold text-white hover:bg-[#e55d06]"
        >
          <span className="material-symbols-outlined text-lg">add</span>
          Gửi khiếu nại
        </Link>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.value || 'all'}
            type="button"
            role="tab"
            aria-selected={status === tab.value}
            onClick={() => {
              setStatus(tab.value);
              setPage(0);
            }}
            className={cn(
              'rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors',
              status === tab.value
                ? 'border-[#09080E] bg-[#09080E] text-white'
                : 'border-[#E5E5E9] bg-white text-[#62626C] hover:border-[#FE6807] hover:text-[#FE6807]',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {query.isLoading && (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        )}
        {query.isError && (
          <div className="rounded-xl border border-[#ffdad6] bg-[#fff8f7] p-6 text-center text-sm text-[#93000a]">
            Không tải được danh sách khiếu nại. Vui lòng thử lại.
          </div>
        )}
        {!query.isLoading && !query.isError && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#E5E5E9] bg-white py-16 text-center">
            <span className="material-symbols-outlined text-4xl text-[#c9c5ce]">support_agent</span>
            <p className="mt-2 text-sm font-semibold text-[#09080E]">Chưa có khiếu nại nào</p>
            <p className="text-xs text-[#62626C]">Các khiếu nại bạn gửi sẽ hiển thị tại đây.</p>
          </div>
        )}
        {items.map((item) => (
          <Link
            key={item.complaintId}
            to={links.detail(item.complaintId)}
            className="block rounded-2xl border border-[#E5E5E9] bg-white p-5 shadow-xs transition hover:border-[#FE6807]/50"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-[#09080E]">#KN-{item.complaintId}</span>
                <ComplaintStatusBadge status={item.status} />
                {item.hasNewResponse && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FE6807]">
                    <span className="h-2 w-2 rounded-full bg-[#FE6807]" />
                    Có phản hồi mới
                  </span>
                )}
              </div>
              <span className="text-xs text-[#62626C]">{formatDateTime(item.createdAt)}</span>
            </div>
            <p className="mt-2 line-clamp-2 text-sm text-[#09080E]">{item.contentPreview}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#62626C]">
              <span>Đơn hàng: {item.orderId ? `#ORD-${item.orderId}` : '—'}</span>
              <span>Phiên: {item.auctionId ? `#AUC-${item.auctionId}` : '—'}</span>
            </div>
          </Link>
        ))}
      </div>

      {totalElements > PAGE_SIZE && (
        <div className="mt-5 flex items-center justify-between text-sm text-[#62626C]">
          <span>
            Trang {page + 1}/{totalPages} · {totalElements} khiếu nại
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="rounded-lg border border-[#E5E5E9] px-3 py-1.5 disabled:opacity-40"
            >
              Trước
            </button>
            <button
              type="button"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-[#E5E5E9] px-3 py-1.5 disabled:opacity-40"
            >
              Sau
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
