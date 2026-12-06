import { useState } from 'react';
import { Link } from 'react-router';

import { Head } from '@/components/seo/head';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useBidderOrders } from '@/features/order-payments/api/order-payment-api';
import { BidderAccountSidebar } from '@/features/order-payments/components/bidder-account-sidebar';
import {
  getBidderStatusMeta,
  normalizeBidderStatus,
} from '@/features/order-payments/components/bidder-order-status';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

const ORDER_TABS = [
  { value: '', label: 'Tất cả' },
  { value: 'UNPAID', label: 'Chưa thanh toán' },
  { value: 'AWAITTING DELIVERY', label: 'Chờ giao hàng' },
  { value: 'DELIVERY', label: 'Đang giao hàng' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'REFUND', label: 'Hoàn tiền' },
];

const BidderOrdersRoute = () => {
  const [statusFilter, setStatusFilter] = useState('');
  const [searchText, setSearchText] = useState('');

  const allOrdersQuery = useBidderOrders({});
  const filteredQuery = useBidderOrders({ status: statusFilter, q: searchText.trim() });

  const allOrders = Array.isArray(allOrdersQuery.data) ? allOrdersQuery.data : [];
  const orders = Array.isArray(filteredQuery.data) ? filteredQuery.data : [];

  const countByStatus = (st) =>
    allOrders.filter((o) => normalizeBidderStatus(o.orderStatus) === st).length;

  const totalValue = allOrders.reduce((sum, o) => sum + Number(o.winningPrice ?? 0), 0);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      <Head title="Đơn hàng của tôi" />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <BidderAccountSidebar activeKey="orders" />

        <section className="space-y-6 lg:col-span-9">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">Đơn hàng của tôi</h1>
            <p className="mt-1 text-xs text-[#62626C]">
              Quản lý toàn bộ đơn hàng thắng đấu giá, tiến độ thanh toán và trạng thái vận chuyển.
            </p>
          </div>

          {/* KPI Cards (Stitch ORD-01) */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 shadow-xs">
              <div className="flex items-center justify-between text-[#B91C1C]">
                <span className="text-xs font-semibold">Chưa thanh toán</span>
                <span className="material-symbols-outlined text-[18px]">hourglass_top</span>
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-[#09080E]">
                {String(countByStatus('UNPAID')).padStart(2, '0')}
              </div>
            </div>

            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 shadow-xs">
              <div className="flex items-center justify-between text-[#854D0E]">
                <span className="text-xs font-semibold">Chờ giao hàng</span>
                <span className="material-symbols-outlined text-[18px]">inventory_2</span>
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-[#09080E]">
                {String(countByStatus('AWAITTING DELIVERY')).padStart(2, '0')}
              </div>
            </div>

            <div className="rounded-xl border border-[#FED7AA] bg-[#FFF1E8] p-4 shadow-xs">
              <div className="flex items-center justify-between text-[#FE6807]">
                <span className="text-xs font-semibold">Đang giao hàng</span>
                <span className="material-symbols-outlined text-[18px]">local_shipping</span>
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-[#09080E]">
                {String(countByStatus('DELIVERY')).padStart(2, '0')}
              </div>
            </div>

            <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 shadow-xs">
              <div className="flex items-center justify-between text-[#166534]">
                <span className="text-xs font-semibold">Hoàn thành</span>
                <span className="material-symbols-outlined text-[18px]">task_alt</span>
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <span className="font-mono text-2xl font-bold text-[#09080E]">
                  {String(countByStatus('COMPLETED')).padStart(2, '0')}
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#166534]">
                  {formatCurrency(totalValue)}
                </span>
              </div>
            </div>
          </div>

          {/* Filter Tabs & Search (Stitch ORD-01) */}
          <div className="space-y-3 rounded-xl border border-[#E5E5E9] bg-white p-3 shadow-xs">
            <div className="flex items-center gap-1 overflow-x-auto border-b border-[#E5E5E9] pb-2">
              {ORDER_TABS.map((tab) => {
                const count = tab.value ? countByStatus(tab.value) : allOrders.length;
                const active = statusFilter === tab.value;
                return (
                  <button
                    key={tab.value || 'all'}
                    type="button"
                    onClick={() => setStatusFilter(tab.value)}
                    className={cn(
                      'flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs transition-colors',
                      active
                        ? 'border border-[#FE6807]/30 bg-[#FFF7ED] font-bold text-[#FE6807]'
                        : 'font-medium text-[#62626C] hover:text-[#09080E]',
                    )}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.5 font-mono text-[11px] font-bold',
                        active ? 'bg-[#FE6807] text-white' : 'bg-[#F7F7F5] text-[#09080E]',
                      )}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-[#7B7B85]">
                search
              </span>
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Tìm theo mã đơn hàng (#ORD-...), mã phiên (#AUC-...), tên sản phẩm..."
                className="h-11 w-full rounded-lg border border-[#E5E5E9] bg-white pl-10 pr-4 text-sm focus:border-2 focus:border-[#09080E] focus:outline-none"
              />
            </div>
          </div>

          {/* Orders List */}
          {filteredQuery.isLoading ? (
            <div className="flex h-48 items-center justify-center rounded-xl border border-[#E5E5E9] bg-white">
              <Spinner size="lg" />
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-xl border border-[#E5E5E9] bg-white p-12 text-center text-sm text-[#62626C]">
              Không tìm thấy đơn hàng nào phù hợp.
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => {
                const orderMeta = getBidderStatusMeta(order.orderStatus);
                const paymentMeta = getBidderStatusMeta(order.paymentStatus);
                const isUnpaid = normalizeBidderStatus(order.paymentStatus) === 'UNPAID';

                return (
                  <article
                    key={order.orderId}
                    className={cn(
                      'overflow-hidden rounded-xl bg-white shadow-sm',
                      isUnpaid ? 'border-2 border-[#FE6807]' : 'border border-[#E5E5E9]',
                    )}
                  >
                    {/* Card Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E9] bg-[#F7F7F5] px-5 py-3">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs">
                        <span className="font-mono text-sm font-bold text-[#09080E]">
                          #ORD-{order.orderId}
                        </span>
                        <span className="text-[#E5E5E9]">|</span>
                        <span className="text-[#62626C]">
                          Mã phiên:{' '}
                          <strong className="text-[#09080E]">#AUC-{order.auctionId}</strong>
                        </span>
                        <span className="text-[#E5E5E9]">|</span>
                        <span className="text-[#62626C]">
                          Ngày tạo: {formatDateTime(order.createdAt)}
                        </span>
                      </div>

                      {order.sellerName && (
                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="text-[#62626C]">Người bán:</span>
                          <span className="font-semibold text-[#09080E]">{order.sellerName}</span>
                          <span className="material-symbols-outlined text-[16px] text-emerald-600">
                            verified
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Card Body */}
                    <div className="p-5">
                      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                        <div className="flex gap-4 md:col-span-7">
                          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-[#E5E5E9] bg-[#F7F7F5]">
                            {order.imageUrl ? (
                              <img
                                src={order.imageUrl}
                                alt={order.productTitle || `Đơn #ORD-${order.orderId}`}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[11px] text-[#62626C]">
                                Không ảnh
                              </div>
                            )}
                          </div>
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-bold',
                                  orderMeta.badgeClass,
                                )}
                              >
                                <span className="material-symbols-outlined text-[14px]">
                                  {orderMeta.icon}
                                </span>
                                <span>{orderMeta.shortLabel}</span>
                              </span>
                              <span
                                className={cn(
                                  'inline-flex items-center rounded border px-2 py-0.5 text-xs font-semibold',
                                  paymentMeta.badgeClass,
                                )}
                              >
                                {paymentMeta.code}
                              </span>
                            </div>
                            <Link
                              to={paths.app.orderDetail.getHref(order.orderId)}
                              className="block text-base font-bold text-[#09080E] hover:text-[#FE6807]"
                            >
                              {order.productTitle || `Đơn hàng trúng đấu giá #ORD-${order.orderId}`}
                            </Link>
                            {order.trackingCode && (
                              <p className="text-xs text-[#62626C]">
                                Vận đơn:{' '}
                                <strong className="font-mono text-[#09080E]">
                                  {order.trackingCode}
                                </strong>
                                {order.carrierName ? ` (${order.carrierName})` : ''}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2 rounded-xl border border-[#E5E5E9] bg-[#FBF8FF] p-4 text-xs md:col-span-5">
                          <div className="flex justify-between text-[#62626C]">
                            <span>Giá trúng đấu giá:</span>
                            <span className="font-mono font-semibold text-[#09080E]">
                              {formatCurrency(order.winningPrice)}
                            </span>
                          </div>
                          <div className="flex justify-between text-[#166534]">
                            <span>Tiền cọc đã khấu trừ:</span>
                            <span className="font-mono font-semibold">
                              -{formatCurrency(order.lockedDeposit)}
                            </span>
                          </div>
                          <div className="flex items-baseline justify-between border-t border-[#E5E5E9] pt-2">
                            <span className="font-bold text-[#09080E]">
                              {isUnpaid ? 'Còn phải thanh toán:' : 'Đã thanh toán:'}
                            </span>
                            <span className="font-mono text-lg font-bold text-[#FE6807]">
                              {formatCurrency(isUnpaid ? order.payableAmount : order.paidAmount)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Action Bar */}
                      <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E5E5E9] pt-4">
                        <Link
                          to={paths.app.orderDetail.getHref(order.orderId)}
                          className="inline-flex h-10 items-center justify-center rounded-lg border border-[#09080E] bg-white px-4 text-xs font-semibold text-[#09080E] hover:bg-[#F7F7F5]"
                        >
                          Xem chi tiết đơn
                        </Link>
                        {isUnpaid ? (
                          <Link
                            to={paths.app.orderPay.getHref(order.orderId)}
                            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#FE6807] px-5 text-xs font-bold text-[#09080E] shadow-xs hover:bg-[#E05600]"
                          >
                            <span>Thanh toán ngay ({formatCurrency(order.payableAmount)})</span>
                            <span className="material-symbols-outlined text-[16px]">
                              arrow_forward
                            </span>
                          </Link>
                        ) : (
                          <Link
                            to={paths.app.orderPaymentResult.getHref(order.orderId)}
                            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#09080E] px-4 text-xs font-semibold text-white"
                          >
                            <span>Xem kết quả thanh toán</span>
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default BidderOrdersRoute;
