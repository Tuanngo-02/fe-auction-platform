import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '@/config/paths';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

import { useDepositSummary, useMyDeposit, useMyDeposits } from '../api/wallet';
import {
  AUCTION_STATUSES,
  DEPOSIT_STATUSES,
  TX_STATUSES,
  txTypeMeta,
  useWalletPaths,
} from '../utils/wallet-meta';

import {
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
const TABS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'LOCKED', label: 'Đang khóa' },
  { value: 'RELEASED', label: 'Đã hoàn' },
  { value: 'DEDUCTED', label: 'Đã khấu trừ' },
];

const SummaryCard = ({ label, data, tone }) => (
  <Card className="p-5">
    <p className="text-xs font-bold uppercase tracking-wider text-[#62626C]">{label}</p>
    <p className={cn('mt-2 text-2xl font-extrabold', tone)}>{formatCurrency(data?.amount ?? 0)}</p>
    <p className="text-xs text-[#62626C]">{data?.count ?? 0} khoản</p>
  </Card>
);

const DepositHistory = ({ depositId }) => {
  const detail = useMyDeposit(depositId);
  if (detail.isLoading) return <p className="p-4 text-sm text-[#62626C]">Đang tải lịch sử...</p>;
  if (detail.isError)
    return <p className="p-4 text-sm text-[#B91C1C]">Không tải được lịch sử khoản cọc.</p>;
  const d = detail.data;
  const history = d?.history || [];
  return (
    <div className="space-y-4 bg-[#FAFAF9] p-4">
      <ol className="relative space-y-4 border-l-2 border-[#E5E5E9] pl-5">
        {history.map((tx) => (
          <li key={tx.transactionId} className="relative">
            <span className="absolute -left-[27px] top-1">
              <TxTypeIcon type={tx.type} />
            </span>
            <div className="ml-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <strong className="text-[#09080E]">{txTypeMeta(tx.type).label}</strong>
              <SignedAmount tx={tx} />
              <Badge meta={TX_STATUSES[tx.status]} />
              <span className="text-xs text-[#62626C]">
                #{tx.code} · {formatDateTime(tx.createdAt)}
              </span>
            </div>
            {tx.description && <p className="ml-4 text-xs text-[#62626C]">{tx.description}</p>}
          </li>
        ))}
        {d?.status === 'LOCKED' && (
          <li className="ml-4 text-xs text-[#854D0E]">
            {d.isWinner
              ? 'Bạn thắng phiên: cọc được giữ để khấu trừ khi thanh toán đơn hàng.'
              : 'Cọc sẽ tự hoàn về ví khi phiên kết thúc nếu bạn không thắng.'}
          </li>
        )}
      </ol>
    </div>
  );
};

/** WAL-07: các khoản tiền cọc của tôi. */
export const MyDeposits = () => {
  const wp = useWalletPaths();
  const [status, setStatus] = useState('ALL');
  const [page, setPage] = useState(0);
  const [expanded, setExpanded] = useState(null);
  const summary = useDepositSummary();
  const list = useMyDeposits({ status, page, size: PAGE_SIZE });
  const items = list.data?.items || [];

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 py-2">
      <PageHeader
        crumbs={[{ label: 'Ví của tôi', to: wp.wallet }, { label: 'Các khoản tiền cọc' }]}
        title="Các khoản tiền cọc của tôi"
        description="Tiền cọc được khóa khi bạn đăng ký phiên và hoàn lại theo chính sách sau khi phiên kết thúc."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard label="Đang khóa" data={summary.data?.LOCKED} tone="text-[#AD4300]" />
        <SummaryCard label="Đã hoàn" data={summary.data?.RELEASED} tone="text-[#166534]" />
        <SummaryCard label="Đã khấu trừ" data={summary.data?.DEDUCTED} tone="text-[#62626C]" />
      </div>

      <div
        role="tablist"
        aria-label="Trạng thái cọc"
        className="flex gap-1 overflow-x-auto border-b border-[#E5E5E9]"
      >
        {TABS.map((t) => (
          <button
            key={t.value}
            role="tab"
            type="button"
            aria-selected={status === t.value}
            onClick={() => {
              setStatus(t.value);
              setPage(0);
              setExpanded(null);
            }}
            className={cn(
              'h-11 shrink-0 border-b-2 px-4 text-sm font-semibold',
              status === t.value
                ? 'border-[#FE6807] text-[#09080E]'
                : 'border-transparent text-[#62626C] hover:text-[#09080E]',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {list.isLoading ? (
        <LoadingBlock label="Đang tải các khoản cọc..." />
      ) : list.isError ? (
        <ErrorBlock onRetry={() => list.refetch()} />
      ) : (
        <Card className="overflow-hidden">
          {items.length === 0 ? (
            <EmptyBlock
              icon="lock"
              title="Chưa có khoản cọc nào"
              description="Đăng ký tham gia một phiên đấu giá để khóa tiền cọc từ ví."
            >
              <Link
                to={paths.auctions.getHref()}
                className="text-sm font-semibold text-[#AD4300] hover:underline"
              >
                Khám phá phiên đấu giá →
              </Link>
            </EmptyBlock>
          ) : (
            <ul className="divide-y divide-[#E5E5E9]">
              {items.map((d) => (
                <li key={d.depositId}>
                  <div className="flex flex-col gap-3 px-4 py-4 md:flex-row md:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      {d.imageUrl ? (
                        <img
                          src={d.imageUrl}
                          alt=""
                          className="h-11 w-11 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F2] text-[#62626C]">
                          <span className="material-symbols-outlined">image</span>
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#09080E]">
                          {d.productName || `Phiên #AUC-${d.auctionId}`}
                        </p>
                        <p className="text-xs text-[#62626C]">
                          #AUC-{d.auctionId} ·{' '}
                          {AUCTION_STATUSES[d.auctionStatus] || d.auctionStatus || '—'}
                          {d.isWinner && (
                            <span className="ml-1 font-semibold text-[#166534]">
                              · Bạn thắng phiên
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 items-center gap-3 md:w-[460px]">
                      <div>
                        <p className="text-[11px] uppercase text-[#62626C]">Tiền cọc</p>
                        <p className="font-bold text-[#09080E]">{formatCurrency(d.amount)}</p>
                      </div>
                      <div>
                        <Badge meta={DEPOSIT_STATUSES[d.status]} />
                        <p className="mt-1 text-[11px] text-[#62626C]">
                          Khóa: {formatDateTime(d.lockedAt)}
                        </p>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Link
                          to={paths.auction.getHref(d.auctionId)}
                          className="rounded-lg border border-[#E5E5E9] px-3 py-2 text-xs font-semibold text-[#09080E] hover:bg-[#F7F7F5]"
                        >
                          Xem phiên
                        </Link>
                        <button
                          type="button"
                          aria-expanded={expanded === d.depositId}
                          onClick={() => setExpanded(expanded === d.depositId ? null : d.depositId)}
                          className="rounded-lg border border-[#E5E5E9] px-3 py-2 text-xs font-semibold text-[#AD4300] hover:bg-[#FFF8F5]"
                        >
                          {expanded === d.depositId ? 'Thu gọn' : 'Chi tiết'}
                        </button>
                      </div>
                    </div>
                  </div>
                  {expanded === d.depositId && <DepositHistory depositId={d.depositId} />}
                </li>
              ))}
            </ul>
          )}
          {(list.data?.totalElements ?? 0) > 0 && (
            <Pagination
              page={page}
              size={PAGE_SIZE}
              total={list.data.totalElements}
              onChange={setPage}
            />
          )}
        </Card>
      )}

      <p className="rounded-lg border border-[#E5E5E9] bg-white p-4 text-xs text-[#62626C]">
        Bạn chỉ có thể hủy đăng ký (và nhận lại cọc ngay) khi phiên chưa bắt đầu và bạn chưa đặt giá
        — thao tác tại trang chi tiết phiên. Hệ thống không cho tự giải phóng cọc trái chính sách.
      </p>
    </div>
  );
};
