import { Link } from 'react-router';

import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { getErrorMessage } from '@/lib/api-client';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

import { useOrderPaymentResult } from '../api/order-payment-api';

const PAYMENT_RESULT_STATUS_META = {
  PAID: {
    label: 'Đơn hàng đã hoàn tất thanh toán',
    icon: 'verified',
    bannerClass: 'border-[#BFDBFE] bg-[#EFF6FF]',
    iconClass: 'text-[#1D4ED8]',
    badgeClass: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
    badgeText: 'PAID',
  },
  UNPAID: {
    label: 'Đơn hàng chưa thanh toán',
    icon: 'error',
    bannerClass: 'border-[#FECACA] bg-[#FEF2F2]',
    iconClass: 'text-[#B91C1C]',
    badgeClass: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
    badgeText: 'UNPAID',
  },
  'AWAITTING DELIVERY': {
    label: 'Đơn hàng đang chờ đơn vị giao hàng',
    icon: 'inventory_2',
    bannerClass: 'border-[#FDE68A] bg-[#FFFBEB]',
    iconClass: 'text-[#854D0E]',
    badgeClass: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
    badgeText: 'AWAITTING DELIVERY',
  },
  DELIVERY: {
    label: 'Đơn hàng đang được giao',
    icon: 'local_shipping',
    bannerClass: 'border-[#FED7AA] bg-[#FFF1E8]',
    iconClass: 'text-[#FE6807]',
    badgeClass: 'border-[#FED7AA] bg-[#FFF1E8] text-[#FE6807]',
    badgeText: 'DELIVERY',
  },
  COMPLETED: {
    label: 'Đơn hàng đã hoàn tất giao hàng',
    icon: 'verified',
    bannerClass: 'border-[#BBF7D0] bg-[#F0FDF4]',
    iconClass: 'text-[#166534]',
    badgeClass: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
    badgeText: 'COMPLETED',
  },
  REFUND: {
    label: 'Đơn hàng đã hoàn tiền',
    icon: 'undo',
    bannerClass: 'border-[#DDD6FE] bg-[#F5F3FF]',
    iconClass: 'text-[#6D28D9]',
    badgeClass: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9]',
    badgeText: 'REFUND',
  },
};

const normalizePaymentResultStatus = (status) => {
  const key = String(status || '')
    .trim()
    .toUpperCase();
  if (!key) return 'UNPAID';
  if (key === 'PENDING' || key === 'PENDING_PAYMENT') return 'UNPAID';
  if (key === 'SUCCESS') return 'PAID';
  if (key === 'AWAITTING_DELIVERY' || key === 'WAITING_DELIVERY') return 'AWAITTING DELIVERY';
  if (key === 'SHIPPING' || key === 'SHIPPED') return 'DELIVERY';
  if (key === 'DELIVERED') return 'COMPLETED';
  return key;
};

export const OrderPaymentResultView = ({ orderId }) => {
  const resultQuery = useOrderPaymentResult(orderId);

  if (resultQuery.isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (resultQuery.isError || !resultQuery.data) {
    return (
      <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-8 text-center text-sm text-[#B91C1C]">
        {getErrorMessage(resultQuery.error)}
      </div>
    );
  }

  const r = resultQuery.data;
  const normalizedPaymentStatus = normalizePaymentResultStatus(r.paymentStatus);
  const normalizedOrderStatus = normalizePaymentResultStatus(r.orderStatus);
  const statusMeta =
    PAYMENT_RESULT_STATUS_META[normalizedPaymentStatus] || PAYMENT_RESULT_STATUS_META.UNPAID;
  const orderStatusMeta = PAYMENT_RESULT_STATUS_META[normalizedOrderStatus];
  const isUnpaid = normalizedPaymentStatus === 'UNPAID';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className={cn('rounded-2xl border p-6 shadow-sm', statusMeta.bannerClass)}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className={cn('material-symbols-outlined text-4xl', statusMeta.iconClass)}>
              {statusMeta.icon}
            </span>
            <div>
              <h1 className="text-xl font-bold text-[#09080E]">{statusMeta.label}</h1>
              <p className="mt-1 text-xs text-[#62626C]">
                Đơn hàng <strong className="font-mono">#ORD-{r.orderId}</strong> • Trạng thái đơn:{' '}
                <strong className="text-[#09080E]">
                  {orderStatusMeta
                    ? `${orderStatusMeta.label} (${orderStatusMeta.badgeText})`
                    : r.orderStatus}
                </strong>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'rounded-full border px-3 py-1 font-mono text-xs font-bold shadow-xs',
                statusMeta.badgeClass,
              )}
            >
              {statusMeta.badgeText}
            </span>
            {orderStatusMeta && orderStatusMeta.badgeText !== statusMeta.badgeText && (
              <span
                className={cn(
                  'rounded-full border px-3 py-1 font-mono text-xs font-bold shadow-xs',
                  orderStatusMeta.badgeClass,
                )}
              >
                {orderStatusMeta.badgeText}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Electronic Receipt (Stitch PAY-02) */}
      <div className="rounded-2xl border border-[#E5E5E9] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E5E5E9] pb-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#FE6807]">receipt_long</span>
            <h2 className="text-base font-bold text-[#09080E]">Biên lai thanh toán điện tử</h2>
          </div>
          {r.paymentId && (
            <span className="font-mono text-xs font-semibold text-[#62626C]">
              Mã GD: #PAY-{r.paymentId}
            </span>
          )}
        </div>

        <div className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-[#62626C]">Sản phẩm đấu giá:</span>
            <strong className="text-right text-[#09080E]">
              {r.productTitle || `Phiên #AUC-${r.auctionId}`}
            </strong>
          </div>
          <div className="flex justify-between">
            <span className="text-[#62626C]">Thời gian ghi nhận:</span>
            <span className="font-medium text-[#09080E]">{formatDateTime(r.createdAt)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#62626C]">Giá trúng đấu giá:</span>
            <span className="font-mono font-semibold text-[#09080E]">
              {formatCurrency(r.winningPrice)}
            </span>
          </div>
          <div className="flex justify-between text-[#166534]">
            <span>Đã khấu trừ tiền đặt cọc:</span>
            <span className="font-mono font-semibold">-{formatCurrency(r.depositApplied)}</span>
          </div>
          <div className="flex justify-between border-t border-[#E5E5E9] pt-3 text-base font-extrabold text-[#09080E]">
            <span>Số tiền thanh toán:</span>
            <span className="font-mono text-xl text-[#FE6807]">
              {formatCurrency(r.paidAmount)}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#E5E5E9] pt-4">
          {isUnpaid && (
            <Link
              to={paths.app.orderPay.getHref(r.orderId)}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-[#FE6807] px-5 text-sm font-bold text-[#09080E]"
            >
              Thanh toán ngay
            </Link>
          )}
          <Link
            to={paths.app.bidding.results.getHref()}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold text-[#09080E] hover:bg-[#F7F7F5]"
          >
            Xem kết quả đấu giá
          </Link>
          <Link
            to={paths.app.walletTransactions.getHref()}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#09080E] px-4 text-sm font-semibold text-white"
          >
            Xem lịch sử giao dịch
          </Link>
        </div>
      </div>
    </div>
  );
};
