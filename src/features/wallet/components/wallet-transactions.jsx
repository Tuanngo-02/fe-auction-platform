import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '@/config/paths';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

import { useWalletTransaction, useWalletTransactions } from '../api/wallet';
import {
  TX_STATUSES,
  TX_TYPE_TABS,
  WITHDRAWAL_STATUSES,
  txTypeMeta,
  useWalletPaths,
} from '../utils/wallet-meta';

import {
  ActionButton,
  Badge,
  Card,
  EmptyBlock,
  ErrorBlock,
  LoadingBlock,
  PageHeader,
  Pagination,
  SignedAmount,
  TxTypeIcon,
} from './wallet-ui';

const PAGE_SIZE = 10;

const reference = (tx) => {
  if (tx.auctionId)
    return { label: `Phiên #AUC-${tx.auctionId}`, to: paths.auction.getHref(tx.auctionId) };
  if (tx.withdrawalId) return { label: `Yêu cầu #WD-${tx.withdrawalId}` };
  if (tx.orderId) return { label: `Đơn #ORD-${tx.orderId}` };
  if (tx.referenceCode) return { label: tx.referenceCode };
  return null;
};

const TIMELINE = {
  WITHDRAWAL: {
    PENDING: ['Đã gửi yêu cầu', 'Tài chính đang xem xét'],
    SUCCESS: ['Đã gửi yêu cầu', 'Tài chính đã duyệt', 'Đã chuyển khoản'],
    FAILED: ['Đã gửi yêu cầu', 'Tài chính xem xét', 'Bị từ chối · đã hoàn giữ chỗ về ví'],
    CANCELLED: ['Đã gửi yêu cầu', 'Bạn đã hủy · đã hoàn giữ chỗ về ví'],
  },
  TOPUP: {
    PENDING: ['Tạo yêu cầu nạp', 'Chờ cổng thanh toán xác nhận'],
    SUCCESS: ['Tạo yêu cầu nạp', 'Cổng xác nhận thành công', 'Đã cộng số dư'],
    FAILED: ['Tạo yêu cầu nạp', 'Cổng báo thất bại'],
    CANCELLED: ['Tạo yêu cầu nạp', 'Đã hủy tại cổng thanh toán'],
  },
};

/** WAL-06: panel chi tiết giao dịch / yêu cầu rút. */
export const TransactionDetailPanel = ({ transactionId, onClose }) => {
  const detail = useWalletTransaction(transactionId);
  const tx = detail.data;
  const steps = tx ? TIMELINE[tx.type]?.[tx.status] : null;
  const ref = tx ? reference(tx) : null;

  return (
    <Card className="sticky top-4 overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#E5E5E9] px-5 py-4">
        <h2 className="text-base font-bold text-[#09080E]">
          Chi tiết giao dịch {tx ? `#${tx.code}` : ''}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng chi tiết"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#62626C] hover:bg-[#F7F7F5]"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>
      {detail.isLoading ? (
        <p className="p-6 text-center text-sm text-[#62626C]">Đang tải...</p>
      ) : detail.isError || !tx ? (
        <p className="p-6 text-center text-sm text-[#B91C1C]">
          Không tìm thấy giao dịch hoặc bạn không có quyền xem.
        </p>
      ) : (
        <div className="space-y-5 p-5">
          <div className="text-center">
            <SignedAmount tx={tx} className="text-3xl" />
            <p className="mt-1 text-sm font-semibold text-[#09080E]">{txTypeMeta(tx.type).label}</p>
            <div className="mt-2">
              <Badge meta={TX_STATUSES[tx.status]} />
            </div>
          </div>
          <dl className="divide-y divide-[#E5E5E9] rounded-lg border border-[#E5E5E9] text-sm">
            {[
              ['Mã giao dịch', tx.code],
              ['Mã tham chiếu', tx.referenceCode || '—'],
              ['Nội dung', tx.description || '—'],
              ['Cổng thanh toán', tx.gatewayName || '—'],
              ['Tạo lúc', formatDateTime(tx.createdAt)],
              ['Cập nhật lúc', formatDateTime(tx.updatedAt)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-3 py-2.5">
                <dt className="shrink-0 text-[#62626C]">{k}</dt>
                <dd className="text-right font-medium text-[#09080E]">{v}</dd>
              </div>
            ))}
          </dl>

          {tx.withdrawal && (
            <div className="space-y-2 rounded-lg border border-[#E5E5E9] p-4 text-sm">
              <div className="flex items-center justify-between">
                <p className="font-bold text-[#09080E]">Yêu cầu rút #{tx.withdrawal.code}</p>
                <Badge meta={WITHDRAWAL_STATUSES[tx.withdrawal.status]} />
              </div>
              <p className="text-[#62626C]">
                Ngân hàng: <strong className="text-[#09080E]">{tx.withdrawal.bankName}</strong>
              </p>
              <p className="text-[#62626C]">
                Số tài khoản:{' '}
                <strong className="text-[#09080E]">{tx.withdrawal.bankAccountMasked}</strong>
              </p>
              <p className="text-[#62626C]">
                Chủ tài khoản:{' '}
                <strong className="text-[#09080E]">{tx.withdrawal.bankAccountHolder}</strong>
              </p>
              {tx.withdrawal.rejectReason && (
                <p className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-[#B91C1C]">
                  Lý do từ chối: {tx.withdrawal.rejectReason}
                </p>
              )}
            </div>
          )}

          {steps && (
            <ol className="space-y-3">
              {steps.map((s, i) => (
                <li key={s} className="flex items-center gap-3 text-sm">
                  <span
                    className={cn(
                      'h-3 w-3 rounded-full',
                      i === steps.length - 1 && tx.status !== 'SUCCESS'
                        ? 'bg-[#854D0E]'
                        : 'bg-[#166534]',
                    )}
                  />
                  <span className="text-[#09080E]">{s}</span>
                </li>
              ))}
            </ol>
          )}

          {ref?.to && (
            <Link
              to={ref.to}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#AD4300] hover:underline"
            >
              Mở {ref.label}
              <span className="material-symbols-outlined text-base">open_in_new</span>
            </Link>
          )}
        </div>
      )}
    </Card>
  );
};

/** WAL-05: lịch sử giao dịch ví. */
export const WalletTransactions = () => {
  const wp = useWalletPaths();
  const [type, setType] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);

  const rangeError = from && to && from > to ? 'Ngày bắt đầu phải trước ngày kết thúc' : null;
  const query = useWalletTransactions({
    type,
    status,
    from: rangeError ? '' : from,
    to: rangeError ? '' : to,
    page,
    size: PAGE_SIZE,
  });
  const items = query.data?.items || [];
  const total = query.data?.totalElements ?? 0;
  const reset = () => {
    setType('ALL');
    setStatus('ALL');
    setFrom('');
    setTo('');
    setPage(0);
  };
  const update = (setter) => (value) => {
    setter(value);
    setPage(0);
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 py-2">
      <PageHeader
        crumbs={[{ label: 'Ví của tôi', to: wp.wallet }, { label: 'Lịch sử giao dịch' }]}
        title="Lịch sử giao dịch"
        description="Tra cứu các giao dịch nạp, rút, cọc, thanh toán và hoàn tiền đã ghi nhận trong ví."
        actions={
          <ActionButton
            variant="secondary"
            icon="refresh"
            loading={query.isFetching}
            onClick={() => query.refetch()}
          >
            Làm mới
          </ActionButton>
        }
      />

      <div
        role="tablist"
        aria-label="Loại giao dịch"
        className="flex gap-1 overflow-x-auto border-b border-[#E5E5E9]"
      >
        {TX_TYPE_TABS.map((t) => (
          <button
            key={t.value}
            role="tab"
            type="button"
            aria-selected={type === t.value}
            onClick={() => update(setType)(t.value)}
            className={cn(
              'h-11 shrink-0 border-b-2 px-4 text-sm font-semibold transition-colors',
              type === t.value
                ? 'border-[#FE6807] text-[#09080E]'
                : 'border-transparent text-[#62626C] hover:text-[#09080E]',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="text-xs font-semibold text-[#62626C]">
          Trạng thái
          <select
            value={status}
            onChange={(e) => update(setStatus)(e.target.value)}
            className="mt-1 block h-10 rounded-lg border border-[#E5E5E9] bg-white px-3 text-sm text-[#09080E]"
          >
            <option value="ALL">Tất cả</option>
            {Object.entries(TX_STATUSES).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold text-[#62626C]">
          Từ ngày
          <input
            type="date"
            value={from}
            onChange={(e) => update(setFrom)(e.target.value)}
            className="mt-1 block h-10 rounded-lg border border-[#E5E5E9] bg-white px-3 text-sm text-[#09080E]"
          />
        </label>
        <label className="text-xs font-semibold text-[#62626C]">
          Đến ngày
          <input
            type="date"
            value={to}
            onChange={(e) => update(setTo)(e.target.value)}
            className="mt-1 block h-10 rounded-lg border border-[#E5E5E9] bg-white px-3 text-sm text-[#09080E]"
          />
        </label>
        <ActionButton variant="secondary" icon="restart_alt" onClick={reset} className="h-10">
          Đặt lại
        </ActionButton>
        {rangeError && <p className="w-full text-xs text-[#B91C1C]">{rangeError}</p>}
      </div>

      <div
        className={cn('grid grid-cols-1 items-start gap-6', selected != null && 'lg:grid-cols-12')}
      >
        <div className={selected != null ? 'lg:col-span-8' : ''}>
          {query.isLoading ? (
            <LoadingBlock label="Đang tải lịch sử giao dịch..." />
          ) : query.isError ? (
            <ErrorBlock onRetry={() => query.refetch()} />
          ) : (
            <Card className="overflow-hidden">
              {items.length === 0 ? (
                <EmptyBlock
                  icon="receipt_long"
                  title="Không có giao dịch phù hợp"
                  description="Thử đổi bộ lọc hoặc nạp tiền vào ví để bắt đầu."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E5E5E9] bg-[#F7F7F5] text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                        <th className="px-4 py-3">Mã GD</th>
                        <th className="px-4 py-3">Loại</th>
                        <th className="px-4 py-3">Tham chiếu</th>
                        <th className="px-4 py-3 text-right">Số tiền</th>
                        <th className="px-4 py-3">Trạng thái</th>
                        <th className="px-4 py-3">Thời gian</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E9]">
                      {items.map((tx) => {
                        const ref = reference(tx);
                        return (
                          <tr
                            key={tx.transactionId}
                            onClick={() => setSelected(tx.transactionId)}
                            className={cn(
                              'cursor-pointer transition-colors',
                              selected === tx.transactionId ? 'bg-[#FFF8F5]' : 'hover:bg-[#FAFAF9]',
                            )}
                          >
                            <td className="whitespace-nowrap px-4 py-3">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelected(tx.transactionId);
                                }}
                                className="font-bold text-[#AD4300] hover:underline"
                              >
                                #{tx.code}
                              </button>
                            </td>
                            <td className="px-4 py-3">
                              <span className="flex items-center gap-2 whitespace-nowrap">
                                <TxTypeIcon type={tx.type} />
                                <span className="font-semibold text-[#09080E]">
                                  {txTypeMeta(tx.type).label}
                                </span>
                              </span>
                            </td>
                            <td className="max-w-[220px] truncate px-4 py-3 text-[#62626C]">
                              {ref?.label || '—'}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <SignedAmount tx={tx} />
                            </td>
                            <td className="px-4 py-3">
                              <Badge meta={TX_STATUSES[tx.status]} />
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-[#62626C]">
                              {formatDateTime(tx.createdAt)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
              {total > 0 && (
                <Pagination page={page} size={PAGE_SIZE} total={total} onChange={setPage} />
              )}
            </Card>
          )}
          <p className="mt-3 text-xs text-[#62626C]">
            Số tiền màu xám là giao dịch chưa thành công; khấu trừ cọc không thay đổi số dư khả
            dụng. Tổng đang xem:{' '}
            {formatCurrency(
              items.reduce(
                (s, t) => s + (t.status === 'SUCCESS' ? Number(t.signedAmount || 0) : 0),
                0,
              ),
            )}
            .
          </p>
        </div>
        {selected != null && (
          <div className="lg:col-span-4">
            <TransactionDetailPanel transactionId={selected} onClose={() => setSelected(null)} />
          </div>
        )}
      </div>
    </div>
  );
};
