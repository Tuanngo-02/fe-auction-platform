import { Link } from 'react-router';

import { paths } from '@/config/paths';
import { formatCurrency, formatDateTime } from '@/utils/format';

import { useWalletOverview } from '../api/wallet';
import {
  AUCTION_STATUSES,
  DEPOSIT_STATUSES,
  TX_STATUSES,
  txTypeMeta,
  useWalletPaths,
} from '../utils/wallet-meta';

import {
  ActionLink,
  Badge,
  Card,
  EmptyBlock,
  ErrorBlock,
  LoadingBlock,
  PageHeader,
  SignedAmount,
  TxTypeIcon,
} from './wallet-ui';

const BalanceCard = ({ label, icon, value, note, noteIcon, highlight, footer }) => (
  <Card className={highlight ? 'border-[#FE6807]/40 p-5' : 'p-5'}>
    <div className="flex items-start justify-between">
      <p className="text-xs font-bold uppercase tracking-wider text-[#62626C]">{label}</p>
      <span
        aria-hidden="true"
        className={
          highlight
            ? 'flex h-10 w-10 items-center justify-center rounded-lg bg-[#FFF1E8] text-[#AD4300]'
            : 'flex h-10 w-10 items-center justify-center rounded-lg bg-[#F4F4F2] text-[#62626C]'
        }
      >
        <span className="material-symbols-outlined">{icon}</span>
      </span>
    </div>
    <p className="mt-3 text-3xl font-extrabold tracking-tight text-[#09080E] tabular-nums">
      {formatCurrency(value)}
    </p>
    {note && (
      <p className="mt-2 flex items-start gap-1.5 text-xs text-[#62626C]">
        <span aria-hidden="true" className="material-symbols-outlined text-sm">
          {noteIcon}
        </span>
        {note}
      </p>
    )}
    {footer && (
      <div className="mt-4 rounded-lg bg-[#F7F7F5] px-3 py-2 text-xs text-[#62626C]">{footer}</div>
    )}
  </Card>
);

export const WalletOverview = () => {
  const wp = useWalletPaths();
  const overview = useWalletOverview();

  if (overview.isLoading) return <LoadingBlock label="Đang tải thông tin ví..." />;
  if (overview.isError || !overview.data) {
    return (
      <ErrorBlock
        message="Không thể tải thông tin ví. Vui lòng thử lại."
        onRetry={() => overview.refetch()}
      />
    );
  }

  const w = overview.data;
  const recent = w.recentTransactions || [];
  const deposits = w.lockedDeposits || [];

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 py-2">
      <PageHeader
        crumbs={[{ label: 'Trang chủ', to: paths.home.getHref() }, { label: 'Ví của tôi' }]}
        title="Ví của tôi"
        description="1 coin = 1 VNĐ. Số dư khả dụng dùng để đặt cọc, thanh toán hoặc rút về ngân hàng."
        actions={
          <>
            {!wp.seller && (
              <ActionLink to={wp.topup} variant="primary" icon="add_circle">
                Nạp tiền
              </ActionLink>
            )}
            <ActionLink
              to={wp.withdraw}
              variant={wp.seller ? 'primary' : 'secondary'}
              icon="payments"
            >
              Rút tiền
            </ActionLink>
            <ActionLink to={wp.transactions} icon="receipt_long">
              Lịch sử giao dịch
            </ActionLink>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <BalanceCard
          highlight
          label="Số dư khả dụng"
          icon="account_balance_wallet"
          value={w.availableBalance}
          noteIcon="check_circle"
          note="Sẵn sàng đặt cọc, thanh toán hoặc rút"
          footer={
            <span className="flex justify-between">
              <span>Hạn mức nạp / giao dịch</span>
              <strong className="text-[#09080E]">{formatCurrency(w.limits?.maxTopup)}</strong>
            </span>
          }
        />
        <BalanceCard
          label="Đang khóa cọc"
          icon="lock"
          value={w.lockedBalance}
          noteIcon="info"
          note={`Tạm khóa cho ${w.lockedDepositCount ?? 0} phiên · không thể chi hoặc rút`}
          footer={
            <span className="flex justify-between">
              <span>Hoàn cọc</span>
              <strong className="text-[#166534]">Tự động khi phiên kết thúc</strong>
            </span>
          }
        />
        <BalanceCard
          label="Chờ rút"
          icon="hourglass_top"
          value={w.pendingWithdrawal}
          noteIcon="schedule"
          note={
            Number(w.pendingWithdrawal) > 0
              ? 'Đang chờ bộ phận Tài chính xử lý'
              : 'Không có yêu cầu rút đang xử lý'
          }
          footer={
            <span className="flex justify-between">
              <span>Rút tối thiểu</span>
              <strong className="text-[#09080E]">{formatCurrency(w.limits?.minWithdrawal)}</strong>
            </span>
          }
        />
      </div>

      <Card className="flex flex-col gap-2 px-5 py-4 text-sm md:flex-row md:items-center md:justify-between">
        <p className="text-[#62626C]">
          Tổng tài sản trong ví ={' '}
          <strong className="text-lg text-[#09080E]">{formatCurrency(w.totalBalance)}</strong>
        </p>
        <p className="text-xs text-[#62626C]">
          {formatCurrency(w.availableBalance)} khả dụng + {formatCurrency(w.lockedBalance)} khóa cọc
          + {formatCurrency(w.pendingWithdrawal)} chờ rút
          {Number(w.bidHoldBalance) > 0 && (
            <> + {formatCurrency(w.bidHoldBalance)} đang giữ cho giá đặt cao nhất</>
          )}
        </p>
      </Card>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <Card className="overflow-hidden lg:col-span-8">
          <div className="flex items-center justify-between px-5 py-4">
            <h2 className="text-lg font-bold text-[#09080E]">Giao dịch gần đây</h2>
            <Link
              to={wp.transactions}
              className="text-sm font-semibold text-[#AD4300] hover:underline"
            >
              Xem tất cả →
            </Link>
          </div>
          {recent.length === 0 ? (
            <EmptyBlock
              title="Chưa có giao dịch nào"
              description={
                wp.seller
                  ? 'Các giao dịch thanh toán đơn hàng và rút tiền từ ví sẽ hiển thị tại đây.'
                  : 'Nạp tiền vào ví để bắt đầu đặt cọc tham gia các phiên đấu giá.'
              }
            />
          ) : (
            <ul className="divide-y divide-[#E5E5E9] border-t border-[#E5E5E9]">
              {recent.map((tx) => (
                <li key={tx.transactionId} className="flex items-center gap-3 px-5 py-3.5">
                  <TxTypeIcon type={tx.type} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#09080E]">
                      {txTypeMeta(tx.type).label}{' '}
                      <span className="font-normal text-[#62626C]">#{tx.code}</span>
                    </p>
                    <p className="truncate text-xs text-[#62626C]">{tx.description || '—'}</p>
                  </div>
                  <div className="hidden sm:block">
                    <Badge meta={TX_STATUSES[tx.status]} />
                  </div>
                  <div className="text-right">
                    <SignedAmount tx={tx} className="text-sm" />
                    <p className="text-[11px] text-[#62626C]">{formatDateTime(tx.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6 lg:col-span-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#09080E]">Tiền cọc đang khóa</h2>
              {!wp.seller && (
                <Link
                  to={wp.deposits}
                  className="text-sm font-semibold text-[#AD4300] hover:underline"
                >
                  Các khoản cọc
                </Link>
              )}
            </div>
            {deposits.length === 0 ? (
              <p className="mt-4 rounded-lg bg-[#F7F7F5] p-4 text-center text-xs text-[#62626C]">
                Bạn chưa khóa cọc cho phiên nào.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {deposits.map((d) => (
                  <li key={d.depositId} className="rounded-lg border border-[#E5E5E9] p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#09080E]">
                          {d.productName || `Phiên #AUC-${d.auctionId}`}
                        </p>
                        <p className="text-xs text-[#62626C]">
                          <Link
                            to={paths.auction.getHref(d.auctionId)}
                            className="font-semibold text-[#AD4300] hover:underline"
                          >
                            #AUC-{d.auctionId}
                          </Link>{' '}
                          · {AUCTION_STATUSES[d.auctionStatus] || d.auctionStatus}
                        </p>
                      </div>
                      <Badge meta={DEPOSIT_STATUSES[d.status]} />
                    </div>
                    <p className="mt-2 text-sm text-[#62626C]">
                      Cọc: <strong className="text-[#09080E]">{formatCurrency(d.amount)}</strong>
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <div className="flex gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs leading-relaxed text-[#854D0E]">
            <span aria-hidden="true" className="material-symbols-outlined text-xl">
              warning
            </span>
            <p>
              <strong>Lưu ý:</strong> Tiền đang khóa cọc không thể chi tiêu hoặc rút. Cọc được hoàn
              tự động về số dư khả dụng khi phiên kết thúc mà bạn không thắng, hoặc khi bạn hủy đăng
              ký trước giờ mở phiên.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
