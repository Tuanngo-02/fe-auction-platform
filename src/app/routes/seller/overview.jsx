import { useMemo } from 'react';
import { Link } from 'react-router';

import { Head } from '@/components/seo/head';
import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useSellerAuctions } from '@/features/seller-auctions/api/get-seller-auctions';
import { AuctionStatusBadge } from '@/features/seller-auctions/components/auction-status-badge';
import { useSellerOrders } from '@/features/seller-orders/api/get-seller-orders';
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from '@/features/seller-orders/components/order-status-badge';
import { useSellerStatistics } from '@/features/seller-statistics/api/get-seller-statistics';
import {
  formatPercent,
  getDateRangePreset,
} from '@/features/seller-statistics/components/statistics-utils';
import { getErrorMessage } from '@/lib/api-client';
import { formatCurrency, formatDateTime } from '@/utils/format';

const SellerOverviewRoute = () => {
  const statsRange = useMemo(() => getDateRangePreset(30), []);

  const statsQuery = useSellerStatistics({ range: statsRange });
  const recentOrdersQuery = useSellerOrders({ filters: { page: 0, size: 5 } });
  const activeAuctionsQuery = useSellerAuctions({
    filters: { status: 'ACTIVE', page: 0, size: 5 },
  });

  const stats = statsQuery.data;
  const recentOrders = recentOrdersQuery.data?.items || [];
  const activeAuctions = activeAuctionsQuery.data?.items || [];

  return (
    <div className="flex flex-col gap-6">
      <Head title="Tổng quan - Kênh người bán" />

      {/* Header & Quick Shortcuts */}
      <section className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">Tổng quan người bán</h1>
          <p className="mt-1 text-sm text-[#62626C]">
            Tóm tắt hiệu quả kinh doanh 30 ngày gần nhất, đơn hàng mới và phiên đang diễn ra
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={paths.sellerPortal.productNew.getHref()}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#FE6807] px-4 text-xs font-bold text-[#09080E] shadow-2xs transition-colors hover:bg-[#e05600]"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-lg">
              add_box
            </span>
            <span>Đăng tải sản phẩm</span>
          </Link>
          <Link
            to={paths.sellerPortal.auctionNew.getHref()}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#09080E] px-4 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#2f3039]"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-lg">
              gavel
            </span>
            <span>Tạo phiên</span>
          </Link>
          <Link
            to={paths.sellerPortal.orders.getHref()}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#E5E5E9] bg-white px-4 text-xs font-semibold text-[#09080E] shadow-2xs transition-colors hover:bg-[#F7F7F5]"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-lg text-[#FE6807]">
              receipt_long
            </span>
            <span>Xem đơn hàng</span>
          </Link>
        </div>
      </section>

      {/* KPI Summary (30 ngày) */}
      <section aria-label="Tóm tắt chỉ số 30 ngày" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#62626C]">
            Chỉ số 30 ngày gần nhất
          </h2>
          <Link
            to={paths.sellerPortal.revenue.getHref()}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#FE6807] hover:underline"
          >
            <span>Xem báo cáo chi tiết</span>
            <span aria-hidden="true" className="material-symbols-outlined text-sm">
              arrow_forward
            </span>
          </Link>
        </div>

        {statsQuery.isLoading ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-[#E5E5E9] bg-white py-10">
            <Spinner />
            <span className="text-sm text-[#62626C]">Đang tải thống kê...</span>
          </div>
        ) : statsQuery.isError ? (
          <div
            role="alert"
            className="flex items-center justify-between gap-4 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]"
          >
            <span>Không thể tải số liệu tổng quan: {getErrorMessage(statsQuery.error)}</span>
            <Button type="button" variant="outline" size="sm" onClick={() => statsQuery.refetch()}>
              Thử lại
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                  Tổng giá trị đơn
                </span>
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-lg text-[#FE6807]"
                >
                  payments
                </span>
              </div>
              <p className="mt-2.5 text-xl font-extrabold text-[#FE6807]">
                {formatCurrency(stats?.totalOrderValue ?? 0)}
              </p>
              <p className="mt-1 text-xs text-[#62626C]">
                Đã thanh toán: {formatCurrency(stats?.paidValue ?? 0)}
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                  Đơn hàng
                </span>
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-lg text-[#62626C]"
                >
                  receipt_long
                </span>
              </div>
              <p className="mt-2.5 text-xl font-extrabold text-[#09080E]">
                {stats?.totalOrders ?? 0} đơn
              </p>
              <p className="mt-1 text-xs text-[#62626C]">
                Hoàn tất: {stats?.completedOrders ?? 0} đơn
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                  Phiên đấu giá
                </span>
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-lg text-[#62626C]"
                >
                  gavel
                </span>
              </div>
              <p className="mt-2.5 text-xl font-extrabold text-[#09080E]">
                {stats?.totalAuctions ?? 0} phiên
              </p>
              <p className="mt-1 text-xs text-[#62626C]">
                Đang diễn ra: {stats?.activeAuctions ?? 0} · Tỉ lệ chốt:{' '}
                {formatPercent(stats?.successRate ?? 0)}
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                  Sản phẩm
                </span>
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-lg text-[#62626C]"
                >
                  inventory_2
                </span>
              </div>
              <p className="mt-2.5 text-xl font-extrabold text-[#09080E]">
                {stats?.totalProducts ?? 0} sản phẩm
              </p>
              <p className="mt-1 text-xs text-[#62626C]">
                Đã duyệt: {stats?.approvedProducts ?? 0} sản phẩm
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Recent Orders & Active Auctions */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        {/* 5 đơn gần nhất */}
        <section className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-2xs xl:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E5E5E9] px-5 py-4">
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="material-symbols-outlined text-xl text-[#FE6807]">
                receipt_long
              </span>
              <h2 className="text-base font-bold text-[#09080E]">Đơn hàng gần nhất</h2>
            </div>
            <Link
              to={paths.sellerPortal.orders.getHref()}
              className="text-xs font-semibold text-[#FE6807] hover:underline"
            >
              Xem tất cả
            </Link>
          </div>

          {recentOrdersQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12">
              <Spinner />
              <span className="text-sm text-[#62626C]">Đang tải đơn hàng...</span>
            </div>
          ) : recentOrdersQuery.isError ? (
            <div role="alert" className="px-5 py-10 text-center text-sm text-[#B91C1C]">
              <p>{getErrorMessage(recentOrdersQuery.error)}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => recentOrdersQuery.refetch()}
              >
                Thử lại
              </Button>
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-[#62626C]">
              Chưa có đơn hàng bán nào gần đây.
            </div>
          ) : (
            <div className="divide-y divide-[#F0F0F2]">
              {recentOrders.map((order) => (
                <div
                  key={order.orderId}
                  className="flex flex-col justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[#FAFAF9] sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        to={paths.sellerPortal.order.getHref(order.orderId)}
                        className="font-mono text-xs font-bold text-[#09080E] hover:text-[#FE6807]"
                      >
                        #ORD-{order.orderId}
                      </Link>
                      <span className="text-xs text-[#62626C]">
                        {formatDateTime(order.createdAt)}
                      </span>
                    </div>
                    <Link
                      to={paths.sellerPortal.order.getHref(order.orderId)}
                      className="mt-0.5 block truncate text-sm font-semibold text-[#09080E] hover:text-[#FE6807]"
                    >
                      {order.productInformation || `Sản phẩm #${order.productId ?? '—'}`}
                    </Link>
                    <p className="mt-0.5 text-xs text-[#62626C]">
                      Người mua:{' '}
                      <span className="font-medium text-[#09080E]">{order.buyerAlias || '—'}</span>
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-1.5 sm:items-end">
                    <span className="text-sm font-extrabold text-[#09080E]">
                      {formatCurrency(order.winningPrice)}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <OrderStatusBadge status={order.orderStatus} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Phiên đang diễn ra */}
        <section className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-2xs xl:col-span-5">
          <div className="flex items-center justify-between border-b border-[#E5E5E9] px-5 py-4">
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="material-symbols-outlined text-xl text-[#FE6807]">
                sensors
              </span>
              <h2 className="text-base font-bold text-[#09080E]">Phiên đang diễn ra</h2>
            </div>
            <Link
              to={paths.sellerPortal.auctions.getHref()}
              className="text-xs font-semibold text-[#FE6807] hover:underline"
            >
              Xem tất cả
            </Link>
          </div>

          {activeAuctionsQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12">
              <Spinner />
              <span className="text-sm text-[#62626C]">Đang tải phiên đấu giá...</span>
            </div>
          ) : activeAuctionsQuery.isError ? (
            <div role="alert" className="px-5 py-10 text-center text-sm text-[#B91C1C]">
              <p>{getErrorMessage(activeAuctionsQuery.error)}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => activeAuctionsQuery.refetch()}
              >
                Thử lại
              </Button>
            </div>
          ) : activeAuctions.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm text-[#62626C]">Hiện không có phiên nào đang diễn ra.</p>
              <Link
                to={paths.sellerPortal.auctionNew.getHref()}
                className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#FE6807] px-3.5 text-xs font-bold text-[#09080E] hover:bg-[#e05600]"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-base">
                  add_circle
                </span>
                <span>Tạo phiên đấu giá</span>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#F0F0F2]">
              {activeAuctions.map((auction) => (
                <div
                  key={auction.auctionId}
                  className="flex flex-col gap-2.5 px-5 py-3.5 transition-colors hover:bg-[#FAFAF9]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#FE6807]">
                      #AUC-{auction.auctionId}
                    </span>
                    <AuctionStatusBadge status={auction.status} />
                  </div>

                  <Link
                    to={paths.sellerPortal.auctionLive.getHref(auction.auctionId)}
                    className="line-clamp-1 text-sm font-semibold text-[#09080E] hover:text-[#FE6807]"
                  >
                    {auction.productInformation || `Phiên đấu giá #${auction.auctionId}`}
                  </Link>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="text-[#62626C]">Giá hiện tại: </span>
                      <span className="font-bold text-[#09080E]">
                        {formatCurrency(auction.currentPrice ?? auction.startingPrice)}
                      </span>
                      <span className="ml-2 text-[#62626C]">
                        ({auction.bidCount ?? 0} lượt bid)
                      </span>
                    </div>
                    <Link
                      to={paths.sellerPortal.auctionLive.getHref(auction.auctionId)}
                      className="inline-flex items-center gap-1 rounded-md bg-[#FFF1E8] px-2.5 py-1 text-xs font-bold text-[#FE6807] hover:bg-[#FE6807] hover:text-[#09080E]"
                    >
                      <span>Theo dõi</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default SellerOverviewRoute;
