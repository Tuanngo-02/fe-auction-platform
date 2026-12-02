import { Link, useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useBidderOrderDetail } from '@/features/order-payments/api/order-payment-api';
import { BidderAccountSidebar } from '@/features/order-payments/components/bidder-account-sidebar';
import {
  getBidderStatusMeta,
  normalizeBidderStatus,
} from '@/features/order-payments/components/bidder-order-status';
import { getErrorMessage } from '@/lib/api-client';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

const getStepIndex = (orderStatus, paymentStatus) => {
  const ord = normalizeBidderStatus(orderStatus);
  const pay = normalizeBidderStatus(paymentStatus);
  if (ord === 'COMPLETED') return 5;
  if (ord === 'DELIVERY') return 4;
  if (ord === 'AWAITTING DELIVERY' || pay === 'PAID') return 3;
  return 2;
};

const BidderOrderDetailRoute = () => {
  const { orderId } = useParams();
  const detailQuery = useBidderOrderDetail(orderId);

  if (detailQuery.isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-8 text-center text-sm text-[#B91C1C]">
          {getErrorMessage(detailQuery.error)}
        </div>
      </div>
    );
  }

  const d = detailQuery.data;
  const orderMeta = getBidderStatusMeta(d.orderStatus);
  const paymentMeta = getBidderStatusMeta(d.paymentStatus);
  const isUnpaid = normalizeBidderStatus(d.paymentStatus) === 'UNPAID';
  const currentStep = getStepIndex(d.orderStatus, d.paymentStatus);

  const steps = [
    { step: 1, title: '1. Đặt cọc & Thắng phiên', sub: 'Đã chốt kết quả' },
    {
      step: 2,
      title: '2. Thanh toán phần còn lại',
      sub: isUnpaid ? 'Chờ thanh toán' : 'Đã thanh toán',
    },
    { step: 3, title: '3. Chờ đơn vị giao hàng', sub: 'AWAITTING DELIVERY' },
    { step: 4, title: '4. Đang giao hàng', sub: d.carrierName || 'DELIVERY' },
    { step: 5, title: '5. Hoàn tất giao hàng', sub: 'COMPLETED' },
  ];

  const timeline = Array.isArray(d.timeline) ? d.timeline : [];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      <Head title={`Chi tiết đơn hàng #ORD-${d.orderId}`} />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <BidderAccountSidebar activeKey="orders" />

        <div className="space-y-6 lg:col-span-9">
          {/* Header (Stitch ORD-02) */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-5 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 text-xs font-bold',
                    orderMeta.badgeClass,
                  )}
                >
                  <span className="material-symbols-outlined text-[15px]">{orderMeta.icon}</span>
                  <span>{orderMeta.label}</span>
                </span>
                <span
                  className={cn(
                    'inline-flex items-center rounded border px-2.5 py-0.5 font-mono text-xs font-bold',
                    paymentMeta.badgeClass,
                  )}
                >
                  {paymentMeta.code}
                </span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
                Chi tiết đơn hàng #ORD-{d.orderId}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to={paths.app.orderPaymentResult.getHref(d.orderId)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#09080E] bg-white px-4 text-xs font-semibold text-[#09080E] hover:bg-[#F7F7F5]"
              >
                <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                <span>Biên lai thanh toán</span>
              </Link>
              <Link
                to={paths.app.complaintNew.getHref({ orderId: d.orderId, auctionId: d.auctionId })}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#FECACA] bg-white px-4 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
              >
                <span className="material-symbols-outlined text-[18px]">report_problem</span>
                <span>Gửi khiếu nại đơn hàng</span>
              </Link>
            </div>
          </div>

          {/* 5-Step Progress Bar */}
          <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-sm">
            <div className="relative">
              <div className="absolute left-10 right-10 top-5 hidden h-0.5 bg-[#E5E5E9] md:block" />
              <div className="relative z-10 grid grid-cols-1 gap-4 md:grid-cols-5 md:gap-2">
                {steps.map((st) => {
                  const done = st.step < currentStep || (st.step === 5 && currentStep === 5);
                  const active = st.step === currentStep && !done;
                  return (
                    <div
                      key={st.step}
                      className={cn(
                        'flex items-center gap-3 md:flex-col md:gap-2 md:text-center',
                        !done && !active && 'opacity-55',
                      )}
                    >
                      <div
                        className={cn(
                          'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-xs',
                          done
                            ? 'bg-[#166534] text-white ring-4 ring-[#F0FDF4]'
                            : active
                              ? 'bg-[#FE6807] text-white ring-4 ring-orange-100'
                              : 'border-2 border-[#7B7B85] bg-[#F7F7F5] text-[#62626C]',
                        )}
                      >
                        {done ? (
                          <span className="material-symbols-outlined text-[20px]">check</span>
                        ) : (
                          st.step
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#09080E]">{st.title}</div>
                        <div className="text-[11px] text-[#62626C]">{st.sub}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 2-Column Main Content */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Left 8 cols */}
            <div className="space-y-6 lg:col-span-8">
              {isUnpaid && (
                <div className="rounded-xl border-2 border-[#FE6807] bg-orange-50 p-5 shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#FE6807] text-white">
                      <span className="material-symbols-outlined text-[24px]">alarm</span>
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-sm font-bold text-[#FE6807]">
                        Đơn hàng chưa hoàn tất thanh toán
                      </h2>
                      <p className="text-xs leading-relaxed text-[#09080E]">
                        Vui lòng xác nhận thanh toán số tiền còn lại{' '}
                        <strong className="font-mono text-[#B91C1C]">
                          {formatCurrency(d.payableAmount)}
                        </strong>{' '}
                        và nhập mã OTP gửi về email để chuyển đơn hàng sang trạng thái chờ giao hàng.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Product Lot Card */}
              <section className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E9] bg-[#FBF8FF] px-6 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#09080E] px-2.5 py-1 font-mono text-xs font-bold text-white">
                      #AUC-{d.auctionId}
                    </span>
                    <span className="text-xs font-semibold text-[#09080E]">
                      Thông tin tài sản trúng đấu giá
                    </span>
                  </div>
                  <Link
                    to={paths.auction.getHref(d.auctionId)}
                    className="text-xs font-semibold text-[#FE6807] hover:underline"
                  >
                    Xem phiên đấu giá →
                  </Link>
                </div>

                <div className="flex flex-col gap-5 p-6 md:flex-row">
                  <div className="h-48 w-full shrink-0 overflow-hidden rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] md:w-48">
                    {d.imageUrl ? (
                      <img
                        src={d.imageUrl}
                        alt={d.productTitle || `Đơn #ORD-${d.orderId}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-[#62626C]">
                        Không có hình ảnh
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-3">
                    <h3 className="text-lg font-bold text-[#09080E]">
                      {d.productTitle || `Đơn hàng #ORD-${d.orderId}`}
                    </h3>
                    <div className="grid grid-cols-2 gap-3 border-y border-[#E5E5E9] py-3 text-xs">
                      <div>
                        <span className="block text-[#62626C]">Giá khởi điểm phiên:</span>
                        <span className="font-mono text-sm font-semibold text-[#09080E]">
                          {d.startingPrice ? formatCurrency(d.startingPrice) : '—'}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[#62626C]">Giá trúng đấu giá:</span>
                        <span className="font-mono text-sm font-bold text-[#FE6807]">
                          {formatCurrency(d.winningPrice)}
                        </span>
                      </div>
                    </div>
                    {d.sellerName && (
                      <div className="flex items-center gap-2 text-xs text-[#62626C]">
                        <span className="material-symbols-outlined text-[18px] text-emerald-600">
                          account_balance
                        </span>
                        <span>
                          Người bán: <strong className="text-[#09080E]">{d.sellerName}</strong>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* Delivery & Address Card */}
              <section className="space-y-4 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-[#E5E5E9] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[22px] text-[#FE6807]">
                      local_shipping
                    </span>
                    <h3 className="text-base font-bold text-[#09080E]">
                      Thông tin nhận hàng &amp; Vận chuyển
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-1.5 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-4 text-xs">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                      Địa chỉ nhận hàng
                    </span>
                    <p className="font-semibold text-[#09080E]">
                      {d.shippingAddress || 'Chưa cập nhật địa chỉ giao hàng'}
                    </p>
                    <p className="pt-1 text-[#62626C]">
                      Người nhận: <strong className="text-[#09080E]">{d.recipientName}</strong>
                      {d.recipientPhone ? ` (${d.recipientPhone})` : ''}
                    </p>
                  </div>

                  <div className="space-y-1.5 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-4 text-xs">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                      Đơn vị vận chuyển
                    </span>
                    <p className="font-semibold text-[#09080E]">
                      {d.carrierName || 'Chưa phân công đơn vị vận chuyển'}
                    </p>
                    <p className="text-[#62626C]">
                      Mã vận đơn:{' '}
                      <strong className="font-mono text-[#09080E]">
                        {d.trackingCode || 'Đang cập nhật'}
                      </strong>
                    </p>
                  </div>
                </div>
              </section>

              {/* Timeline */}
              {timeline.length > 0 && (
                <section className="space-y-4 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2 border-b border-[#E5E5E9] pb-3">
                    <span className="material-symbols-outlined text-[20px] text-[#62626C]">
                      history
                    </span>
                    <h3 className="text-base font-bold text-[#09080E]">Nhật ký xử lý đơn hàng</h3>
                  </div>
                  <div className="relative space-y-5 pl-6 before:absolute before:bottom-2 before:left-2.5 before:top-2 before:w-0.5 before:bg-[#E5E5E9]">
                    {timeline.map((ev, idx) => (
                      <div key={`${ev.title}-${idx}`} className="relative">
                        <div className="absolute -left-[22px] top-1 h-3 w-3 rounded-full bg-emerald-600 ring-4 ring-white" />
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="text-xs font-bold text-[#09080E]">{ev.title}</span>
                          {ev.timestamp && (
                            <span className="font-mono text-[11px] text-[#62626C]">
                              {formatDateTime(ev.timestamp)}
                            </span>
                          )}
                        </div>
                        {ev.description && (
                          <p className="mt-0.5 text-xs text-[#62626C]">{ev.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Right 4 cols: Sticky Financial Breakdown */}
            <div className="lg:col-span-4 lg:sticky lg:top-20">
              <div className="space-y-4 rounded-xl border-2 border-[#09080E] bg-white p-6 shadow-md">
                <div className="flex items-center justify-between border-b border-[#E5E5E9] pb-3">
                  <h2 className="text-base font-bold text-[#09080E]">Nghĩa vụ tài chính</h2>
                  <span className="material-symbols-outlined text-[20px] text-[#FE6807]">
                    account_balance
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#62626C]">Giá trúng đấu giá</span>
                    <span className="font-mono font-semibold text-[#09080E]">
                      {formatCurrency(d.winningPrice)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#166534]">
                    <span>Tiền đặt cọc đã khấu trừ</span>
                    <span className="font-mono font-bold">
                      -{formatCurrency(d.lockedDeposit)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E5E5E9] pt-3 text-sm font-extrabold text-[#09080E]">
                    <span>{isUnpaid ? 'Còn phải thanh toán' : 'Số tiền đã thanh toán'}</span>
                    <span className="font-mono text-lg text-[#FE6807]">
                      {formatCurrency(isUnpaid ? d.payableAmount : d.paidAmount)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  {isUnpaid ? (
                    <Link
                      to={paths.app.orderPay.getHref(d.orderId)}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#FE6807] text-xs font-bold text-[#09080E] hover:bg-[#E05600]"
                    >
                      <span>Thanh toán ngay ({formatCurrency(d.payableAmount)})</span>
                    </Link>
                  ) : (
                    <Link
                      to={paths.app.orderPaymentResult.getHref(d.orderId)}
                      className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#09080E] text-xs font-semibold text-white"
                    >
                      Xem kết quả thanh toán
                    </Link>
                  )}

                  {normalizeBidderStatus(d.orderStatus) === 'COMPLETED' && (
                    <Link
                      to={paths.app.orderReview.getHref(d.orderId)}
                      className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] text-xs font-semibold text-[#09080E] hover:bg-[#E5E5E9]/60"
                    >
                      Đánh giá đơn hàng
                    </Link>
                  )}

                  <Link
                    to={paths.app.orders.getHref()}
                    className="block text-center text-xs font-semibold text-[#62626C] hover:text-[#09080E]"
                  >
                    ← Quay lại danh sách đơn hàng
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BidderOrderDetailRoute;
