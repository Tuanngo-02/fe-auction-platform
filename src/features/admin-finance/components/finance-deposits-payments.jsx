import { useState } from 'react';
import { Link } from 'react-router';

import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { formatCurrency, formatDateTime } from '@/utils/format';

import {
  useFinanceAuctionPayments,
  useFinanceDepositDetail,
  useFinanceDeposits,
  useFinancePaymentDetail,
} from '../api/admin-finance';

import {
  FinancePagination,
  FinanceSearchInput,
  FinanceStatusBadge,
} from './finance-status-badge';

export const FinanceDepositsView = () => {
  const [status, setStatus] = useState('');
  const [auctionId, setAuctionId] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);

  const query = useFinanceDeposits({ status, auctionId, q: q.trim(), page, size: 15 });
  const items = Array.isArray(query.data?.items) ? query.data.items : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#09080E]">FIN-05: Quản lý tiền đặt trước</h1>
          <p className="mt-1 text-xs text-[#62626C]">
            Theo dõi các khoản tiền cọc ký quỹ đang khóa, đã cấn trừ hoặc đã giải tỏa theo phiên.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <FinanceSearchInput
            value={q}
            onChange={(val) => {
              setQ(val);
              setPage(0);
            }}
            placeholder="Tìm #DEP-, #AUC-, tên bidder..."
          />
          <input
            type="number"
            value={auctionId}
            onChange={(e) => {
              setAuctionId(e.target.value);
              setPage(0);
            }}
            placeholder="Lọc ID phiên..."
            className="h-10 w-36 rounded-lg border border-[#E5E5E9] bg-white px-3 text-xs"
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
            <option value="LOCKED">Đang khóa (LOCKED)</option>
            <option value="APPLIED">Đã cấn trừ (APPLIED)</option>
            <option value="RELEASED">Đã giải tỏa (RELEASED)</option>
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
                    <th className="px-4 py-3 font-semibold">Mã cọc</th>
                    <th className="px-4 py-3 font-semibold">Phiên</th>
                    <th className="px-4 py-3 font-semibold">Người đặt cọc</th>
                    <th className="px-4 py-3 font-semibold">Số tiền</th>
                    <th className="px-4 py-3 font-semibold">Trạng thái cọc</th>
                    <th className="px-4 py-3 font-semibold">Trạng thái phiên</th>
                    <th className="px-4 py-3 text-right font-semibold">Chi tiết</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E9]">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-[#62626C]">
                        Không có khoản cọc nào.
                      </td>
                    </tr>
                  ) : (
                    items.map((d) => (
                      <tr key={d.depositId} className="hover:bg-[#F7F7F5]/60">
                        <td className="px-4 py-3 font-mono font-bold">#DEP-{d.depositId}</td>
                        <td className="px-4 py-3 font-mono">#AUC-{d.auctionId}</td>
                        <td className="px-4 py-3">{d.bidderName || `Bidder #${d.bidderId}`}</td>
                        <td className="px-4 py-3 font-mono font-bold">
                          {formatCurrency(d.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <FinanceStatusBadge status={d.status} />
                        </td>
                        <td className="px-4 py-3 font-mono text-[#62626C]">
                          {d.auctionStatus || '—'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            to={paths.adminPortal.financeDeposit.getHref(d.depositId)}
                            className="inline-flex rounded-lg border border-[#09080E] px-3 py-1.5 font-semibold text-[#09080E]"
                          >
                            Xem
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

export const FinanceDepositDetailView = ({ depositId }) => {
  const query = useFinanceDepositDetail(depositId);
  if (query.isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }
  const d = query.data;
  if (!d) return <p className="text-sm text-[#B91C1C]">Không tìm thấy khoản cọc.</p>;
  const txs = Array.isArray(d.transactions) ? d.transactions : [];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to={paths.adminPortal.financeDeposits.getHref()}
          className="text-xs font-semibold text-[#62626C] hover:text-[#09080E]"
        >
          ← Quay lại danh sách tiền cọc
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-[#09080E]">
          FIN-06: Chi tiết khoản cọc #DEP-{d.depositId}
        </h1>
      </div>

      <div className="space-y-3 rounded-xl border border-[#E5E5E9] bg-white p-5 text-sm shadow-xs">
        <div className="flex justify-between">
          <span className="text-[#62626C]">Phiên đấu giá:</span>
          <strong className="font-mono">
            #AUC-{d.auctionId} ({d.auctionStatus})
          </strong>
        </div>
        <div className="flex justify-between">
          <span className="text-[#62626C]">Người đặt cọc:</span>
          <strong>{d.bidderName || `Bidder #${d.bidderId}`}</strong>
        </div>
        <div className="flex justify-between">
          <span className="text-[#62626C]">Số tiền cọc:</span>
          <strong className="font-mono text-lg text-[#FE6807]">{formatCurrency(d.amount)}</strong>
        </div>
        <div className="flex justify-between">
          <span className="text-[#62626C]">Trạng thái:</span>
          <FinanceStatusBadge status={d.status} />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-xs">
        <div className="border-b border-[#E5E5E9] px-5 py-3 text-sm font-bold text-[#09080E]">
          Lịch sử giao dịch liên quan
        </div>
        <div className="divide-y divide-[#E5E5E9] text-xs">
          {txs.length === 0 ? (
            <p className="p-5 text-center text-[#62626C]">Chưa có giao dịch ví liên quan.</p>
          ) : (
            txs.map((t) => (
              <div key={t.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <span className="font-mono font-bold text-[#09080E]">{t.transactionType}</span>
                  <span className="ml-2 text-[#62626C]">{formatDateTime(t.createdAt)}</span>
                </div>
                <span className="font-mono font-bold">{formatCurrency(t.amount)}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export const FinanceAuctionPaymentsView = () => {
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);

  const query = useFinanceAuctionPayments({ status, q: q.trim(), page, size: 15 });
  const items = Array.isArray(query.data?.items) ? query.data.items : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#09080E]">
            FIN-07: Theo dõi thanh toán đấu giá
          </h1>
          <p className="mt-1 text-xs text-[#62626C]">
            Danh sách thanh toán đơn hàng thắng đấu giá từ người mua.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <FinanceSearchInput
            value={q}
            onChange={(val) => {
              setQ(val);
              setPage(0);
            }}
            placeholder="Tìm #PAY-, #ORD-, #AUC-..."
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
            <option value="PAID">Đã thanh toán (PAID)</option>
            <option value="UNPAID">Chưa thanh toán (UNPAID)</option>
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
                    <th className="px-4 py-3 font-semibold">Mã GD</th>
                    <th className="px-4 py-3 font-semibold">Đơn hàng</th>
                    <th className="px-4 py-3 font-semibold">Phiên</th>
                    <th className="px-4 py-3 font-semibold">Số tiền</th>
                    <th className="px-4 py-3 font-semibold">Thanh toán</th>
                    <th className="px-4 py-3 font-semibold">Trạng thái đơn</th>
                    <th className="px-4 py-3 text-right font-semibold">Chi tiết</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E9]">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-[#62626C]">
                        Chưa có thanh toán nào.
                      </td>
                    </tr>
                  ) : (
                    items.map((p) => (
                      <tr key={p.paymentId} className="hover:bg-[#F7F7F5]/60">
                        <td className="px-4 py-3 font-mono font-bold">#PAY-{p.paymentId}</td>
                        <td className="px-4 py-3 font-mono">#ORD-{p.orderId}</td>
                        <td className="px-4 py-3 font-mono">
                          {p.auctionId ? `#AUC-${p.auctionId}` : '—'}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-[#FE6807]">
                          {formatCurrency(p.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <FinanceStatusBadge status={p.status} />
                        </td>
                        <td className="px-4 py-3 font-mono text-[#62626C]">
                          {p.orderStatus || '—'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            to={paths.adminPortal.financePayment.getHref(p.paymentId)}
                            className="inline-flex rounded-lg border border-[#09080E] px-3 py-1.5 font-semibold text-[#09080E]"
                          >
                            Xem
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

export const FinancePaymentDetailView = ({ paymentId }) => {
  const query = useFinancePaymentDetail(paymentId);
  if (query.isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }
  const p = query.data;
  if (!p) return <p className="text-sm text-[#B91C1C]">Không tìm thấy giao dịch thanh toán.</p>;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to={paths.adminPortal.financePayments.getHref()}
          className="text-xs font-semibold text-[#62626C] hover:text-[#09080E]"
        >
          ← Quay lại danh sách thanh toán
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-[#09080E]">
          FIN-08: Chi tiết thanh toán #PAY-{p.paymentId}
        </h1>
      </div>

      <div className="space-y-3 rounded-xl border border-[#E5E5E9] bg-white p-6 text-sm shadow-xs">
        <div className="flex justify-between">
          <span className="text-[#62626C]">Đơn hàng / Phiên:</span>
          <strong className="font-mono">
            #ORD-{p.orderId} • #AUC-{p.auctionId}
          </strong>
        </div>
        <div className="flex justify-between">
          <span className="text-[#62626C]">Người trúng đấu giá:</span>
          <strong>{p.bidderName || '—'}</strong>
        </div>
        <div className="flex justify-between">
          <span className="text-[#62626C]">Giá trúng đấu giá:</span>
          <span className="font-mono font-semibold">{formatCurrency(p.winningPrice)}</span>
        </div>
        <div className="flex justify-between text-[#166534]">
          <span>Đã khấu trừ tiền cọc:</span>
          <span className="font-mono font-semibold">-{formatCurrency(p.depositDeducted)}</span>
        </div>
        <div className="flex justify-between border-t border-[#E5E5E9] pt-3 text-base font-bold">
          <span>Số tiền thanh toán cuối:</span>
          <span className="font-mono text-xl text-[#FE6807]">{formatCurrency(p.finalPaid)}</span>
        </div>
        <div className="flex justify-between pt-2">
          <span className="text-[#62626C]">Trạng thái thanh toán / đơn:</span>
          <div className="flex items-center gap-2">
            <FinanceStatusBadge status={p.status} />
            <span className="font-mono text-xs text-[#62626C]">({p.orderStatus})</span>
          </div>
        </div>
      </div>
    </div>
  );
};
