import { useState } from 'react';
import { Link } from 'react-router';

import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import {
  useAssignComplaint,
  useSupportComplaints,
} from '@/features/admin-support/api/admin-support';
import { ComplaintStatusBadge } from '@/features/admin-support/components/complaint-status-badge';
import { STATUS_TABS } from '@/features/admin-support/utils/support-meta';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

const PAGE_SIZE = 10;

export const SupportComplaintList = ({ initialStatus = 'PENDING' }) => {
  const [status, setStatus] = useState(initialStatus);
  const [mine, setMine] = useState(false);
  const [keywordInput, setKeywordInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);
  const assign = useAssignComplaint();

  const query = useSupportComplaints({
    status,
    assignedToMe: mine || undefined,
    keyword,
    page,
    size: PAGE_SIZE,
  });
  const items = query.data?.items || [];
  const total = query.data?.totalElements ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E5E5E9] pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">Tiếp nhận khiếu nại</h1>
        <p className="mt-1 text-sm text-[#62626C]">
          Tiếp nhận, xử lý và phản hồi khiếu nại, tranh chấp của người dùng.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={status === tab.value}
              onClick={() => {
                setStatus(tab.value);
                setPage(0);
              }}
              className={cn(
                'rounded-full border px-4 py-1.5 text-xs font-semibold',
                status === tab.value
                  ? 'border-[#09080E] bg-[#09080E] text-white'
                  : 'border-[#E5E5E9] bg-white text-[#62626C] hover:border-[#FE6807]',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-[#09080E]">
          <input
            type="checkbox"
            checked={mine}
            onChange={(e) => {
              setMine(e.target.checked);
              setPage(0);
            }}
            className="accent-[#FE6807]"
          />
          Chỉ khiếu nại của tôi
        </label>
      </div>

      <form
        className="flex gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setKeyword(keywordInput.trim());
          setPage(0);
        }}
      >
        <input
          aria-label="Từ khóa"
          value={keywordInput}
          onChange={(e) => setKeywordInput(e.target.value)}
          placeholder="Tìm theo mã, nội dung hoặc tên người gửi…"
          className="h-10 flex-1 rounded-lg border border-[#E5E5E9] bg-white px-3.5 text-sm focus:border-[#FE6807] focus:outline-none"
        />
        <button
          type="submit"
          className="h-10 rounded-lg bg-[#09080E] px-4 text-sm font-semibold text-white"
        >
          Tìm kiếm
        </button>
      </form>

      {query.isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      ) : query.isError ? (
        <div className="rounded-xl border border-[#ffdad6] bg-[#fff8f7] p-6 text-center text-sm text-[#93000a]">
          Không tải được danh sách khiếu nại.
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5E5E9] bg-white py-14 text-center text-sm text-[#62626C]">
          Không có khiếu nại nào.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E5E5E9] bg-white shadow-xs">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="bg-[#F7F7F5] text-[11px] uppercase tracking-wider text-[#62626C]">
                {[
                  'Mã',
                  'Người gửi',
                  'Liên quan',
                  'Nội dung',
                  'Phụ trách',
                  'Trạng thái',
                  'Ngày gửi',
                  '',
                ].map((h) => (
                  <th key={h} className="px-4 py-3 font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.complaintId} className="border-t border-[#F1F1EF] hover:bg-[#FAFAF8]">
                  <td className="px-4 py-3 font-semibold">#KN-{c.complaintId}</td>
                  <td className="px-4 py-3">{c.requesterName || '—'}</td>
                  <td className="px-4 py-3 text-xs text-[#62626C]">
                    {c.orderId && <div>Đơn #ORD-{c.orderId}</div>}
                    {c.auctionId && <div>Phiên #AUC-{c.auctionId}</div>}
                    {!c.orderId && !c.auctionId && '—'}
                  </td>
                  <td className="max-w-[300px] px-4 py-3">
                    <span className="line-clamp-2">{c.contentPreview}</span>
                  </td>
                  <td className="px-4 py-3">{c.supportAdminName || '—'}</td>
                  <td className="px-4 py-3">
                    <ComplaintStatusBadge status={c.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-[#62626C]">
                    {formatDateTime(c.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      {c.status === 'PENDING' && (
                        <button
                          type="button"
                          disabled={assign.isPending}
                          onClick={() => assign.mutate({ complaintId: c.complaintId })}
                          className="h-8 rounded-lg bg-[#FE6807] px-2.5 text-xs font-bold text-[#09080E] disabled:opacity-50"
                        >
                          Tiếp nhận
                        </button>
                      )}
                      <Link
                        to={paths.adminPortal.supportComplaint.getHref(c.complaintId)}
                        className="inline-flex h-8 items-center rounded-lg border border-[#E5E5E9] px-2.5 text-xs font-semibold"
                      >
                        Xem
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {total > PAGE_SIZE && (
        <div className="flex items-center justify-between text-sm text-[#62626C]">
          <span>
            Trang {page + 1}/{totalPages} · {total} khiếu nại
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-[#E5E5E9] bg-white px-3 py-1.5 disabled:opacity-40"
            >
              Trước
            </button>
            <button
              type="button"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-[#E5E5E9] bg-white px-3 py-1.5 disabled:opacity-40"
            >
              Sau
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
