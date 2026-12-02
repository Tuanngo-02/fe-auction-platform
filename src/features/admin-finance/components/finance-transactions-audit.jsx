import { useState } from 'react';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { formatCurrency, formatDateTime } from '@/utils/format';

import {
  useFinanceAbnormalTransactions,
  useFinanceRefunds,
  useFinanceTopups,
  useFinanceTransactions,
  useProcessAbnormalTransaction,
  useProcessRefund,
} from '../api/admin-finance';

import {
  FinancePagination,
  FinanceSearchInput,
  FinanceStatusBadge,
} from './finance-status-badge';

const TransactionsTable = ({ query, onPageChange }) => {
  const items = Array.isArray(query.data?.items) ? query.data.items : [];
  if (query.isLoading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F7F7F5] text-[#62626C]">
            <tr>
              <th className="px-4 py-3 font-semibold">Mã GD</th>
              <th className="px-4 py-3 font-semibold">Người dùng</th>
              <th className="px-4 py-3 font-semibold">Loại</th>
              <th className="px-4 py-3 font-semibold">Kênh / Mã đối soát</th>
              <th className="px-4 py-3 font-semibold">Số tiền</th>
              <th className="px-4 py-3 font-semibold">Trạng thái</th>
              <th className="px-4 py-3 font-semibold">Thời gian</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E9]">
            {items.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#62626C]">
                  Không có giao dịch nào.
                </td>
              </tr>
            ) : (
              items.map((t) => (
                <tr key={t.transactionId} className="hover:bg-[#F7F7F5]/60">
                  <td className="px-4 py-3 font-mono font-bold">#TX-{t.transactionId}</td>
                  <td className="px-4 py-3">{t.userName || `User #${t.userId}`}</td>
                  <td className="px-4 py-3 font-mono">{t.type}</td>
                  <td className="px-4 py-3 font-mono text-[#62626C]">
                    {t.gateway || 'WALLET'} {t.referenceCode ? `• ${t.referenceCode}` : ''}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-[#09080E]">
                    {formatCurrency(t.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <FinanceStatusBadge status={t.status} />
                  </td>
                  <td className="px-4 py-3 text-[#62626C]">{formatDateTime(t.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <FinancePagination
        page={query.data?.page ?? 0}
        totalPages={query.data?.totalPages ?? 0}
        onPageChange={onPageChange}
      />
    </>
  );
};

export const FinanceTopupsView = () => {
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const query = useFinanceTopups({ status, q: q.trim(), page, size: 15 });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#09080E]">FIN-02: Giao dịch nạp tiền</h1>
          <p className="mt-1 text-xs text-[#62626C]">
            Tra cứu các giao dịch nạp tiền vào ví qua SePay, Sandbox.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <FinanceSearchInput
            value={q}
            onChange={(val) => {
              setQ(val);
              setPage(0);
            }}
            placeholder="Tìm #TX-, mã đối soát, tên..."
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
            <option value="SUCCESS">Thành công (SUCCESS)</option>
            <option value="PENDING">Đang chờ (PENDING)</option>
            <option value="FAILED">Thất bại (FAILED)</option>
          </select>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-xs">
        <TransactionsTable query={query} onPageChange={setPage} />
      </div>
    </div>
  );
};

export const FinanceAllTransactionsView = () => {
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const query = useFinanceTransactions({ type, status, q: q.trim(), page, size: 15 });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#09080E]">
            FIN-11: Tra cứu toàn bộ giao dịch
          </h1>
          <p className="mt-1 text-xs text-[#62626C]">
            Lịch sử toàn bộ biến động số dư ví trên toàn hệ thống.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <FinanceSearchInput
            value={q}
            onChange={(val) => {
              setQ(val);
              setPage(0);
            }}
            placeholder="Tìm #TX-, mã đối soát, tên..."
          />
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(0);
            }}
            className="h-10 rounded-lg border border-[#E5E5E9] bg-white px-3 text-xs font-semibold"
          >
            <option value="">Tất cả loại GD</option>
            <option value="TOPUP">Nạp tiền (TOPUP)</option>
            <option value="WITHDRAWAL">Rút tiền (WITHDRAWAL)</option>
            <option value="DEPOSIT_LOCK">Khóa cọc (DEPOSIT_LOCK)</option>
            <option value="ORDER_PAYMENT">Thanh toán đơn (ORDER_PAYMENT)</option>
            <option value="REFUND">Hoàn tiền (REFUND)</option>
          </select>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(0);
            }}
            className="h-10 rounded-lg border border-[#E5E5E9] bg-white px-3 text-xs font-semibold"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="SUCCESS">Thành công</option>
            <option value="PENDING">Đang chờ</option>
            <option value="FAILED">Thất bại</option>
          </select>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-xs">
        <TransactionsTable query={query} onPageChange={setPage} />
      </div>
    </div>
  );
};

export const FinanceAbnormalTransactionsView = () => {
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const [resolution, setResolution] = useState('MANUAL_ADJUSTMENT');
  const [note, setNote] = useState('');

  const query = useFinanceAbnormalTransactions({ status, q: q.trim(), page, size: 15 });
  const processMutation = useProcessAbnormalTransaction();
  const items = Array.isArray(query.data?.items) ? query.data.items : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#09080E]">
            FIN-12 / FIN-13: Giao dịch bất thường &amp; Đối soát
          </h1>
          <p className="mt-1 text-xs text-[#62626C]">
            Kiểm tra các cảnh báo sai lệch số tiền hoặc giao dịch bất thường cần đối soát thủ công.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <FinanceSearchInput
            value={q}
            onChange={(val) => {
              setQ(val);
              setPage(0);
            }}
            placeholder="Tìm #ALT-, #TX-, lý do..."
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
            <option value="OPEN">Đang mở (OPEN)</option>
            <option value="RESOLVED">Đã đối soát (RESOLVED)</option>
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
                    <th className="px-4 py-3 font-semibold">Mã CB</th>
                    <th className="px-4 py-3 font-semibold">Giao dịch</th>
                    <th className="px-4 py-3 font-semibold">Lý do cảnh báo</th>
                    <th className="px-4 py-3 font-semibold">Trạng thái</th>
                    <th className="px-4 py-3 text-right font-semibold">Xử lý</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E9]">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-[#62626C]">
                        Không có cảnh báo giao dịch nào.
                      </td>
                    </tr>
                  ) : (
                    items.map((a) => (
                      <tr key={a.alertId} className="hover:bg-[#F7F7F5]/60">
                        <td className="px-4 py-3 font-mono font-bold">#ALT-{a.alertId}</td>
                        <td className="px-4 py-3 font-mono">
                          {a.transactionId ? `#TX-${a.transactionId}` : '—'}{' '}
                          {a.amount ? `(${formatCurrency(a.amount)})` : ''}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-[#09080E]">{a.reason}</div>
                          {a.note && (
                            <div className="mt-0.5 text-[11px] text-[#62626C]">
                              Ghi chú: {a.note}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <FinanceStatusBadge status={a.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          {a.status === 'OPEN' ? (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => {
                                setSelected(a);
                                setResolution('MANUAL_ADJUSTMENT');
                                setNote('');
                              }}
                            >
                              Đối soát
                            </Button>
                          ) : (
                            <span className="font-mono text-[11px] text-[#166534]">
                              {a.resolution}
                            </span>
                          )}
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

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#E5E5E9] bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-[#09080E]">
              FIN-13: Đối soát cảnh báo #ALT-{selected.alertId}
            </h2>
            <p className="text-xs text-[#62626C]">{selected.reason}</p>
            <div>
              <label className="mb-1 block text-xs font-semibold">Phương án xử lý</label>
              <select
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E5E5E9] px-3 text-xs font-semibold"
              >
                <option value="MANUAL_ADJUSTMENT">MANUAL_ADJUSTMENT (Điều chỉnh thủ công)</option>
                <option value="VERIFIED_VALID">VERIFIED_VALID (Xác nhận hợp lệ)</option>
                <option value="REVERSED">REVERSED (Đảo giao dịch)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Ghi chú đối soát</label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Nhập kết quả kiểm tra chứng từ ngân hàng..."
                className="w-full rounded-lg border border-[#E5E5E9] p-3 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setSelected(null)}>
                Hủy
              </Button>
              <Button
                type="button"
                isLoading={processMutation.isPending}
                onClick={async () => {
                  await processMutation.mutateAsync({
                    alertId: selected.alertId,
                    resolution,
                    note,
                  });
                  setSelected(null);
                }}
              >
                Xác nhận đối soát
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const FinanceRefundsView = () => {
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const [reason, setReason] = useState('');

  const query = useFinanceRefunds({ status, q: q.trim(), page, size: 15 });
  const processMutation = useProcessRefund();
  const items = Array.isArray(query.data?.items) ? query.data.items : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#09080E]">
            FIN-15 / FIN-16: Danh sách &amp; Phê duyệt hoàn tiền
          </h1>
          <p className="mt-1 text-xs text-[#62626C]">
            Phê duyệt hoặc từ chối các đề nghị hoàn tiền từ khiếu nại hoặc phiên bị hủy.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <FinanceSearchInput
            value={q}
            onChange={(val) => {
              setQ(val);
              setPage(0);
            }}
            placeholder="Tìm #REF-, #PAY-, #ORD-, lý do..."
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
                    <th className="px-4 py-3 font-semibold">Mã HT</th>
                    <th className="px-4 py-3 font-semibold">Thanh toán / Đơn</th>
                    <th className="px-4 py-3 font-semibold">Số tiền hoàn</th>
                    <th className="px-4 py-3 font-semibold">Lý do</th>
                    <th className="px-4 py-3 font-semibold">Trạng thái</th>
                    <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E9]">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-[#62626C]">
                        Chưa có yêu cầu hoàn tiền nào.
                      </td>
                    </tr>
                  ) : (
                    items.map((r) => (
                      <tr key={r.refundId} className="hover:bg-[#F7F7F5]/60">
                        <td className="px-4 py-3 font-mono font-bold">#REF-{r.refundId}</td>
                        <td className="px-4 py-3 font-mono">
                          #PAY-{r.paymentId} {r.orderId ? `• #ORD-${r.orderId}` : ''}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-[#FE6807]">
                          {formatCurrency(r.amount)}
                        </td>
                        <td className="px-4 py-3 text-[#62626C]">{r.reason || '—'}</td>
                        <td className="px-4 py-3">
                          <FinanceStatusBadge status={r.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          {r.status === 'PENDING' ? (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => {
                                setSelected(r);
                                setReason(r.reason || '');
                              }}
                            >
                              Xử lý
                            </Button>
                          ) : (
                            <span className="text-[11px] text-[#62626C]">
                              {formatDateTime(r.processedAt)}
                            </span>
                          )}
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

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#E5E5E9] bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-[#09080E]">
              FIN-16: Phê duyệt hoàn tiền #REF-{selected.refundId}
            </h2>
            <p className="text-sm font-mono font-bold text-[#FE6807]">
              Số tiền: {formatCurrency(selected.amount)}
            </p>
            <div>
              <label className="mb-1 block text-xs font-semibold">Lý do / Ghi chú xử lý</label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Nhập ghi chú phê duyệt hoặc từ chối..."
                className="w-full rounded-lg border border-[#E5E5E9] p-3 text-xs"
              />
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setSelected(null)}>
                Đóng
              </Button>
              <Button
                type="button"
                variant="destructive"
                isLoading={processMutation.isPending}
                onClick={async () => {
                  await processMutation.mutateAsync({
                    refundId: selected.refundId,
                    action: 'REJECT',
                    reason,
                  });
                  setSelected(null);
                }}
              >
                Từ chối
              </Button>
              <Button
                type="button"
                isLoading={processMutation.isPending}
                onClick={async () => {
                  await processMutation.mutateAsync({
                    refundId: selected.refundId,
                    action: 'APPROVE',
                    reason,
                  });
                  setSelected(null);
                }}
              >
                Phê duyệt hoàn tiền
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
