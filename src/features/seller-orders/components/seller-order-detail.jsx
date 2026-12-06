import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useSellerOrder } from '@/features/seller-orders/api/get-seller-order';
import {
  getConditionLabel,
  getTimelineStatusLabel,
} from '@/features/seller-orders/components/order-status';
import {
  DeliveryStatusBadge,
  OrderStatusBadge,
  PaymentStatusBadge,
} from '@/features/seller-orders/components/order-status-badge';
import { getErrorMessage } from '@/lib/api-client';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

export const SellerOrderDetail = ({ orderId }) => {
  const orderQuery = useSellerOrder({ orderId });
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  if (orderQuery.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E5E5E9] bg-white py-20">
        <Spinner size="lg" />
        <p className="text-sm text-[#62626C]">Đang tải chi tiết đơn hàng...</p>
      </div>
    );
  }

  if (orderQuery.isError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E5E5E9] bg-white px-6 py-16 text-center"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C]">
          <span aria-hidden="true" className="material-symbols-outlined text-2xl">
            error_outline
          </span>
        </div>
        <h1 className="text-base font-bold text-[#09080E]">Không thể tải chi tiết đơn hàng</h1>
        <p className="max-w-md text-xs text-[#62626C]">{getErrorMessage(orderQuery.error)}</p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => orderQuery.refetch()}>
            Thử lại
          </Button>
          <Link
            to={paths.sellerPortal.orders.getHref()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E5E9] bg-white px-3.5 text-xs font-semibold text-[#09080E] hover:bg-[#F7F7F5]"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-base">
              arrow_back
            </span>
            <span>Quay lại danh sách</span>
          </Link>
        </div>
      </div>
    );
  }

  const order = orderQuery.data;
  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E5E5E9] bg-white px-6 py-16 text-center">
        <span aria-hidden="true" className="material-symbols-outlined text-4xl text-[#62626C]">
          receipt_long
        </span>
        <h1 className="text-base font-bold text-[#09080E]">Không tìm thấy đơn hàng</h1>
        <Link
          to={paths.sellerPortal.orders.getHref()}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#FE6807] px-4 text-xs font-bold text-[#09080E] hover:bg-[#e05600]"
        >
          Quay lại danh sách đơn hàng
        </Link>
      </div>
    );
  }

  const product = order.product || {};
  const images = Array.isArray(product.images) ? product.images : [];
  const activeImage = images[selectedImageIndex] || images[0] || null;
  const payments = Array.isArray(order.payments) ? order.payments : [];
  const timeline = Array.isArray(order.timeline) ? order.timeline : [];

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumb & Header */}
      <section className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-4 xl:flex-row xl:items-center">
        <div>
          <nav
            aria-label="Đường dẫn"
            className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#62626C]"
          >
            <Link
              to={paths.sellerPortal.root.getHref()}
              className="transition-colors hover:text-[#09080E]"
            >
              Tổng quan
            </Link>
            <span aria-hidden="true" className="material-symbols-outlined text-sm">
              chevron_right
            </span>
            <Link
              to={paths.sellerPortal.orders.getHref()}
              className="transition-colors hover:text-[#09080E]"
            >
              Đơn hàng bán
            </Link>
            <span aria-hidden="true" className="material-symbols-outlined text-sm">
              chevron_right
            </span>
            <span className="font-semibold text-[#09080E]">#ORD-{order.orderId}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
              Chi tiết đơn hàng bán #ORD-{order.orderId}
            </h1>
            <OrderStatusBadge status={order.orderStatus} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
          <p className="mt-1 text-xs text-[#62626C]">
            Ngày tạo đơn:{' '}
            <span className="font-semibold text-[#09080E]">{formatDateTime(order.createdAt)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to={paths.sellerPortal.orders.getHref()}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#E5E5E9] bg-white px-4 text-xs font-semibold text-[#09080E] shadow-2xs transition-colors hover:bg-[#F7F7F5]"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-base">
              arrow_back
            </span>
            <span>Quay lại danh sách</span>
          </Link>

          {order.auctionId && (
            <Link
              to={paths.sellerPortal.auctionResult.getHref(order.auctionId)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#FE6807] px-4 text-xs font-bold text-[#09080E] shadow-2xs transition-colors hover:bg-[#e05600]"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-base">
                gavel
              </span>
              <span>Xem kết quả phiên #AUC-{order.auctionId}</span>
            </Link>
          )}
        </div>
      </section>

      {/* Timeline trạng thái */}
      <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
        <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E9] pb-3">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="material-symbols-outlined text-xl text-[#FE6807]">
              timeline
            </span>
            <h2 className="text-base font-bold text-[#09080E]">Tiến trình trạng thái đơn hàng</h2>
          </div>
          <span className="text-xs text-[#62626C]">Chế độ chỉ đọc</span>
        </div>

        {timeline.length === 0 ? (
          <p className="text-sm text-[#62626C]">Chưa có mốc cập nhật trạng thái nào.</p>
        ) : (
          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {timeline.map((step, index) => {
              const isLatest = index === timeline.length - 1;
              return (
                <li
                  key={`${step.status}-${step.time || index}`}
                  className={cn(
                    'flex items-start gap-3 rounded-lg border p-3.5',
                    isLatest
                      ? 'border-[#FED7AA] bg-[#FFF1E8]/60'
                      : 'border-[#E5E5E9] bg-[#F7F7F5]/60',
                  )}
                >
                  <div
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold',
                      isLatest
                        ? 'border-[#FE6807] bg-[#FE6807] text-[#09080E]'
                        : 'border-[#166534] bg-[#DCFCE7] text-[#166534]',
                    )}
                  >
                    {isLatest ? (
                      <span aria-hidden="true" className="material-symbols-outlined text-base">
                        radio_button_checked
                      </span>
                    ) : (
                      <span aria-hidden="true" className="material-symbols-outlined text-base">
                        check
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p
                      className={cn(
                        'text-sm font-bold',
                        isLatest ? 'text-[#09080E]' : 'text-[#09080E]',
                      )}
                    >
                      {getTimelineStatusLabel(step.status)}
                    </p>
                    <p className="mt-0.5 text-xs text-[#62626C]">{formatDateTime(step.time)}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* 2-Column Main Grid */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column (7 cols): Product, Buyer & Shipping, Shipment */}
        <div className="space-y-6 lg:col-span-7">
          {/* Thông tin sản phẩm */}
          <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
            <div className="mb-5 flex items-center justify-between border-b border-[#E5E5E9] pb-3.5">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-xl text-[#FE6807]"
                >
                  inventory_2
                </span>
                <h2 className="text-base font-bold text-[#09080E]">Sản phẩm trúng đấu giá</h2>
              </div>
              {product.productId && (
                <Link
                  to={paths.sellerPortal.productDetail.getHref(product.productId)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#FE6807] hover:underline"
                >
                  <span>#PRD-{product.productId}</span>
                  <span aria-hidden="true" className="material-symbols-outlined text-sm">
                    open_in_new
                  </span>
                </Link>
              )}
            </div>

            <div className="flex flex-col gap-5 sm:flex-row">
              <div className="shrink-0 space-y-2 sm:w-44">
                <div className="h-44 w-full overflow-hidden rounded-xl border border-[#E5E5E9] bg-[#F7F7F5]">
                  {activeImage?.imageUrl ? (
                    <img
                      src={activeImage.imageUrl}
                      alt={product.productInformation || `Sản phẩm #${product.productId ?? ''}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#62626C]">
                      <span aria-hidden="true" className="material-symbols-outlined text-4xl">
                        image
                      </span>
                    </div>
                  )}
                </div>

                {images.length > 1 && (
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {images.map((img, idx) => (
                      <button
                        key={img.imageId || idx}
                        type="button"
                        onClick={() => setSelectedImageIndex(idx)}
                        className={cn(
                          'h-10 w-10 shrink-0 overflow-hidden rounded-md border transition-all',
                          idx === selectedImageIndex
                            ? 'border-[#FE6807] ring-2 ring-[#FE6807]/30'
                            : 'border-[#E5E5E9] opacity-75 hover:opacity-100',
                        )}
                      >
                        <img
                          src={img.imageUrl}
                          alt={`Ảnh ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-3">
                <h3 className="text-base font-bold leading-snug text-[#09080E]">
                  {product.productInformation || '—'}
                </h3>

                <dl className="grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
                  <div className="rounded-lg bg-[#F7F7F5] px-3 py-2">
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#62626C]">
                      Danh mục
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#09080E]">
                      {product.categoryName || '—'}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-[#F7F7F5] px-3 py-2">
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#62626C]">
                      Tình trạng
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#09080E]">
                      {getConditionLabel(product.condition)}
                    </dd>
                  </div>
                </dl>

                {order.auctionId && (
                  <div className="pt-1">
                    <Link
                      to={paths.sellerPortal.auctionResult.getHref(order.auctionId)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#09080E] underline transition-colors hover:text-[#FE6807]"
                    >
                      <span>Xem biên bản kết quả phiên #AUC-{order.auctionId}</span>
                      <span aria-hidden="true" className="material-symbols-outlined text-sm">
                        description
                      </span>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Người mua & Địa chỉ giao hàng */}
          <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
            <div className="mb-4 flex items-center gap-2 border-b border-[#E5E5E9] pb-3.5">
              <span aria-hidden="true" className="material-symbols-outlined text-xl text-[#FE6807]">
                person_pin
              </span>
              <h2 className="text-base font-bold text-[#09080E]">
                Người mua &amp; Địa chỉ giao hàng
              </h2>
            </div>

            <dl className="space-y-4 text-sm">
              <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3.5">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                  Người mua (Định danh ẩn danh)
                </dt>
                <dd className="mt-1 font-bold text-[#09080E]">{order.buyer?.alias || '—'}</dd>
              </div>

              <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3.5">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                  Địa chỉ giao hàng
                </dt>
                <dd className="mt-1 font-medium text-[#09080E]">
                  {order.shippingAddress?.addressText || 'Chưa có địa chỉ giao hàng'}
                </dd>
              </div>
            </dl>
          </section>

          {/* Thông tin vận chuyển */}
          <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
            <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E9] pb-3.5">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-xl text-[#FE6807]"
                >
                  local_shipping
                </span>
                <h2 className="text-base font-bold text-[#09080E]">Thông tin vận chuyển</h2>
              </div>
              {order.shipment && <DeliveryStatusBadge status={order.shipment.deliveryStatus} />}
            </div>

            {order.shipment ? (
              <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-lg bg-[#F7F7F5] p-3">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                    Mã vận chuyển
                  </dt>
                  <dd className="mt-1 font-mono font-bold text-[#09080E]">
                    #SHP-{order.shipment.shipmentId}
                  </dd>
                </div>
                <div className="rounded-lg bg-[#F7F7F5] p-3">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                    Cập nhật gần nhất
                  </dt>
                  <dd className="mt-1 font-semibold text-[#09080E]">
                    {formatDateTime(order.shipment.updatedAt)}
                  </dd>
                </div>
              </dl>
            ) : (
              <div className="rounded-lg border border-dashed border-[#E5E5E9] bg-[#F7F7F5] p-4 text-sm text-[#62626C]">
                Chưa có thông tin vận chuyển cho đơn hàng này.
              </div>
            )}
          </section>
        </div>

        {/* Right Column (5 cols): Winning Price & Payments */}
        <div className="space-y-6 lg:col-span-5">
          {/* Giá thắng & Quy định chỉ đọc */}
          <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
            <div className="mb-4 flex items-center gap-2 border-b border-[#E5E5E9] pb-3.5">
              <span aria-hidden="true" className="material-symbols-outlined text-xl text-[#FE6807]">
                payments
              </span>
              <h2 className="text-base font-bold text-[#09080E]">Giá trị đơn hàng</h2>
            </div>

            <div className="rounded-xl border border-[#FED7AA] bg-[#FFF1E8] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                Giá thắng đấu giá
              </p>
              <p className="mt-1 text-2xl font-extrabold tracking-tight text-[#FE6807]">
                {formatCurrency(order.winningPrice)}
              </p>
            </div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between py-1">
                <dt className="text-[#62626C]">Trạng thái đơn</dt>
                <dd>
                  <OrderStatusBadge status={order.orderStatus} />
                </dd>
              </div>
              <div className="flex items-center justify-between py-1">
                <dt className="text-[#62626C]">Trạng thái thanh toán</dt>
                <dd>
                  <PaymentStatusBadge status={order.paymentStatus} />
                </dd>
              </div>
              <div className="flex items-center justify-between py-1">
                <dt className="text-[#62626C]">Thời điểm tạo đơn</dt>
                <dd className="font-medium text-[#09080E]">{formatDateTime(order.createdAt)}</dd>
              </div>
            </dl>

            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3 text-xs leading-relaxed text-[#62626C]">
              <span
                aria-hidden="true"
                className="material-symbols-outlined mt-0.5 shrink-0 text-base"
              >
                info
              </span>
              <p>
                Người bán chỉ có quyền theo dõi đơn hàng, không thể tự chỉnh sửa số tiền hoặc trạng
                thái đơn. Mọi thay đổi thanh toán và vận chuyển được hệ thống cập nhật tự động.
              </p>
            </div>
          </section>

          {/* Danh sách thanh toán */}
          <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
            <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E9] pb-3.5">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-xl text-[#FE6807]"
                >
                  account_balance_wallet
                </span>
                <h2 className="text-base font-bold text-[#09080E]">Lịch sử thanh toán</h2>
              </div>
              <span className="rounded-full bg-[#F7F7F5] px-2.5 py-0.5 text-xs font-semibold text-[#62626C]">
                {payments.length} giao dịch
              </span>
            </div>

            {payments.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#E5E5E9] bg-[#F7F7F5] p-4 text-sm text-[#62626C]">
                Chưa ghi nhận giao dịch thanh toán nào.
              </div>
            ) : (
              <ul className="space-y-3">
                {payments.map((payment) => (
                  <li
                    key={payment.paymentId}
                    className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5]/60 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#09080E]">
                        #PAY-{payment.paymentId}
                      </span>
                      <PaymentStatusBadge status={payment.paymentStatus} />
                    </div>
                    <div className="mt-2 flex items-baseline justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#09080E]">
                        {formatCurrency(payment.amount)}
                      </span>
                      <span className="text-xs text-[#62626C]">
                        {formatDateTime(payment.createdAt)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
