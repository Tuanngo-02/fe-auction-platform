import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { formatCurrency, formatDateTime } from '@/utils/format';

import {
  useFinanceWithdrawalDetail,
  useFinanceWithdrawals,
  useProcessWithdrawal,
} from '../api/admin-finance';

import {
  FinancePagination,
  FinanceSearchInput,
  FinanceStatusBadge,
} from './finance-status-badge';

export const FinanceWithdrawalsView = () => {
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);

  const query = useFinanceWithdrawals({ status, q: q.trim(), page, size: 15 });
  const items = Array.isArray(query.data?.items) ? query.data.items : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#09080E]">FIN-03: Danh sách yêu cầu rút tiền</h1>
          <p className="mt-1 text-xs text-[#62626C]">
            Kiểm tra thông tin ngân hàng và phê duyệt hoặc từ chối yêu cầu rút tiền của người dùng.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FinanceSearchInput
            value={q}
            onChange={(val) => {
              setQ(val);
              setPage(0);
            }}
            placeholder="Tìm #WD-, tên, ngân hàng, STK..."
          />
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(0);
            }}
            className="h-10 rounded-lg border border-[#E5E5E9] bg-white px-3 text-xs font-semibold"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="PENDING">Chờ duyệt (PENDING)</option>
            <option value="APPROVED">Đã duyệt (APPROVED)</option>
            <option value="REJECTED">Đã từ chối (REJECTED)</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-xs">
        {query.isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <Spinner size="lg" />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F7F5] text-[#62626C]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Mã YC</th>
                    <th className="px-4 py-3 font-semibold">Người dùng</th>
                    <th className="px-4 py-3 font-semibold">Ngân hàng / STK</th>
                    <th className="px-4 py-3 font-semibold">Số tiền</th>
                    <th className="px-4 py-3 font-semibold">Trạng thái</th>
                    <th className="px-4 py-3 font-semibold">Ngày tạo</th>
                    <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E9]">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-[#62626C]">
                        Không có yêu cầu rút tiền nào.
                      </td>
                    </tr>
                  ) : (
                    items.map((w) => (
                      <tr key={w.withdrawalId} className="hover:bg-[#F7F7F5]/60">
                        <td className="px-4 py-3 font-mono font-bold text-[#09080E]">
                          #WD-{w.withdrawalId}
                        </td>
                        <td className="px-4 py-3">{w.userName || `User #${w.userId}`}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[#09080E]">{w.bankName || '—'}</div>
                          <div className="font-mono text-[11px] text-[#62626C]">
                            {w.bankAccount || '—'}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-[#FE6807]">
                          {formatCurrency(w.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <FinanceStatusBadge status={w.status} />
                        </td>
                        <td className="px-4 py-3 text-[#62626C]">{formatDateTime(w.createdAt)}</td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            to={paths.adminPortal.financeWithdrawal.getHref(w.withdrawalId)}
                            className="inline-flex rounded-lg border border-[#09080E] px-3 py-1.5 font-semibold text-[#09080E] hover:bg-[#F7F7F5]"
                          >
                            Chi tiết &amp; Duyệt
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <FinancePagination
              page={query.data?.page ?? 0}
              totalPages={query.data?.totalPages ?? 0}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </div>
  );
};

export const FinanceWithdrawalDetailView = ({ withdrawalId }) => {
  const detailQuery = useFinanceWithdrawalDetail(withdrawalId);
  const processMutation = useProcessWithdrawal();
  const [rejectReason, setRejectReason] = useState('');

  if (detailQuery.isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const w = detailQuery.data;
  if (!w) {
    return (
      <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-6 text-sm text-[#B91C1C]">
        Không tìm thấy yêu cầu rút tiền.
      </div>
    );
  }

  const isPending = w.status === 'PENDING';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to={paths.adminPortal.financeWithdrawals.getHref()}
            className="text-xs font-semibold text-[#62626C] hover:text-[#09080E]"
          >
            ← Quay lại danh sách rút tiền
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-[#09080E]">
            FIN-04: Chi tiết rút tiền #WD-{w.withdrawalId}
          </h1>
        </div>
        <FinanceStatusBadge status={w.status} />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-[#E5E5E9] bg-white p-5 text-sm shadow-xs">
          <h2 className="border-b border-[#E5E5E9] pb-2 font-bold text-[#09080E]">
            Thông tin yêu cầu
          </h2>
          <div className="flex justify-between">
            <span className="text-[#62626C]">Số tiền rút:</span>
            <strong className="font-mono text-lg text-[#FE6807]">
              {formatCurrency(w.amount)}
            </strong>
          </div>
          <div className="flex justify-between">
            <span className="text-[#62626C]">Ngân hàng:</span>
            <strong>{w.bankName || '—'}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-[#62626C]">Số tài khoản:</span>
            <strong className="font-mono">{w.bankAccount || '—'}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-[#62626C]">Chủ tài khoản:</span>
            <strong>{w.bankAccountHolder || '—'}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-[#62626C]">Ngày tạo:</span>
            <span>{formatDateTime(w.createdAt)}</span>
          </div>
          {w.rejectReason && (
            <div className="rounded-lg bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
              <strong>Lý do từ chối:</strong> {w.rejectReason}
            </div>
          )}
        </div>

        <div className="space-y-3 rounded-xl border border-[#E5E5E9] bg-white p-5 text-sm shadow-xs">
          <h2 className="border-b border-[#E5E5E9] pb-2 font-bold text-[#09080E]">
            Thông tin người dùng &amp; Ví
          </h2>
          <div className="flex justify-between">
            <span className="text-[#62626C]">Họ tên:</span>
            <strong>{w.user?.fullName || '—'}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-[#62626C]">Email:</span>
            <span>{w.user?.email || '—'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#62626C]">Số dư khả dụng còn lại:</span>
            <strong className="font-mono text-[#166534]">
              {formatCurrency(w.user?.availableBalance ?? 0)}
            </strong>
          </div>
        </div>
      </div>

      {isPending && (
        <div className="space-y-4 rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-xs">
          <h2 className="text-sm font-bold text-[#09080E]">Xử lý yêu cầu rút tiền</h2>
          <textarea
            rows={2}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Nhập lý do từ chối (nếu từ chối, tiền sẽ được hoàn lại vào ví người dùng)..."
            className="w-full rounded-lg border border-[#E5E5E9] p-3 text-xs focus:border-[#09080E] focus:outline-none"
          />
          <div className="flex flex-wrap justify-end gap-3">
            <Button
              type="button"
              variant="destructive"
              isLoading={processMutation.isPending}
              onClick={() =>
                processMutation.mutate({
                  withdrawalId: w.withdrawalId,
                  action: 'REJECT',
                  rejectReason,
                })
              }
            >
              Từ chối &amp; Hoàn ví
            </Button>
            <Button
              type="button"
              isLoading={processMutation.isPending}
              onClick={() =>
                processMutation.mutate({
                  withdrawalId: w.withdrawalId,
                  action: 'APPROVE',
                })
              }
            >
              Phê duyệt chuyển tiền
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
