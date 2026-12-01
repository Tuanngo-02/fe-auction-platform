import { formatCurrency, formatDateTime } from '@/utils/format';

import { useTopup } from '../api/wallet';
import { TX_STATUSES, useWalletPaths } from '../utils/wallet-meta';

import {
  ActionButton,
  ActionLink,
  Badge,
  Card,
  ErrorBlock,
  LoadingBlock,
  PageHeader,
  TopupStepper,
} from './wallet-ui';

const VIEWS = {
  SUCCESS: {
    icon: 'check_circle',
    ring: 'bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]',
    title: 'Nạp tiền thành công',
    text: 'Số dư ví đã được cộng sau khi cổng thanh toán xác nhận giao dịch.',
  },
  PENDING: {
    icon: 'hourglass_top',
    ring: 'bg-[#FFFBEB] text-[#854D0E] border-[#FDE68A]',
    title: 'Đang chờ xác nhận',
    text: 'Cổng thanh toán chưa xác nhận giao dịch. Số dư chưa được cộng, vui lòng kiểm tra lại sau.',
  },
  FAILED: {
    icon: 'error',
    ring: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
    title: 'Nạp tiền thất bại',
    text: 'Cổng thanh toán báo giao dịch không thành công. Số dư ví không thay đổi.',
  },
  CANCELLED: {
    icon: 'block',
    ring: 'bg-[#F4F4F2] text-[#62626C] border-[#E5E5E9]',
    title: 'Giao dịch đã hủy',
    text: 'Bạn đã hủy giao dịch tại cổng thanh toán. Số dư ví không thay đổi.',
  },
};

export const WalletTopupResult = ({ referenceCode }) => {
  const wp = useWalletPaths();
  const topup = useTopup(referenceCode, {
    refetchInterval: (query) =>
      query.state.data?.transaction?.status === 'PENDING' ? 5000 : false,
  });

  if (!referenceCode) return <ErrorBlock message="Thiếu mã giao dịch nạp tiền." />;
  if (topup.isLoading) return <LoadingBlock label="Đang đọc kết quả từ hệ thống..." />;
  if (topup.isError || !topup.data) {
    return (
      <ErrorBlock message="Không tìm thấy giao dịch nạp tiền." onRetry={() => topup.refetch()} />
    );
  }

  const tx = topup.data.transaction;
  const view = VIEWS[tx.status] || VIEWS.PENDING;

  return (
    <div className="mx-auto w-full max-w-[720px] space-y-6 py-2">
      <PageHeader
        crumbs={[{ label: 'Ví của tôi', to: wp.wallet }, { label: 'Kết quả nạp tiền' }]}
        title="Kết quả nạp tiền"
      />
      <TopupStepper current={3} />
      <Card className="p-6 text-center sm:p-8">
        <span
          aria-hidden="true"
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 ${view.ring}`}
        >
          <span className="material-symbols-outlined text-4xl">{view.icon}</span>
        </span>
        <h2 className="mt-4 text-2xl font-extrabold text-[#09080E]">{view.title}</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-[#62626C]">{view.text}</p>
        <p
          className={`mt-4 text-3xl font-extrabold ${tx.status === 'SUCCESS' ? 'text-[#166534]' : 'text-[#09080E]'}`}
        >
          {tx.status === 'SUCCESS' ? '+' : ''}
          {formatCurrency(tx.amount)}
        </p>

        <dl className="mt-6 divide-y divide-[#E5E5E9] rounded-lg border border-[#E5E5E9] text-left text-sm">
          {[
            [
              'Mã giao dịch',
              <span key="r" className="font-mono font-semibold">
                {tx.referenceCode}
              </span>,
            ],
            ['Số tiền', formatCurrency(tx.amount)],
            ['Cổng thanh toán', topup.data.gatewayName],
            ['Khởi tạo lúc', formatDateTime(tx.createdAt)],
            ['Cập nhật lúc', formatDateTime(tx.updatedAt)],
            ['Trạng thái', <Badge key="s" meta={TX_STATUSES[tx.status]} />],
            [
              'Số dư khả dụng hiện tại',
              <strong key="b">{formatCurrency(topup.data.wallet?.availableBalance)}</strong>,
            ],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-4 px-4 py-3">
              <dt className="text-[#62626C]">{k}</dt>
              <dd className="text-right text-[#09080E]">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <ActionLink to={wp.wallet} variant="primary" icon="account_balance_wallet">
            Về ví của tôi
          </ActionLink>
          <ActionLink to={wp.transactions} icon="receipt_long">
            Xem giao dịch
          </ActionLink>
          {tx.status === 'PENDING' && (
            <ActionButton
              variant="secondary"
              icon="refresh"
              loading={topup.isFetching}
              onClick={() => topup.refetch()}
            >
              Kiểm tra lại
            </ActionButton>
          )}
          {tx.status === 'PENDING' && (
            <ActionLink to={wp.gatewayPage(tx.gateway, tx.referenceCode)} icon="open_in_new">
              Mở lại cổng thanh toán
            </ActionLink>
          )}
          {(tx.status === 'FAILED' || tx.status === 'CANCELLED') && (
            <ActionLink to={wp.topup} icon="replay">
              Nạp lại
            </ActionLink>
          )}
        </div>
      </Card>
      <p className="text-center text-xs text-[#62626C]">
        Mỗi giao dịch chỉ được cộng tiền một lần dù trang được tải lại nhiều lần.
      </p>
    </div>
  );
};
