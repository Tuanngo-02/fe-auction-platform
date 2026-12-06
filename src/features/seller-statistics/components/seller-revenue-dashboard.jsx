import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useSellerStatistics } from '@/features/seller-statistics/api/get-seller-statistics';
import { AuctionStatusBreakdown } from '@/features/seller-statistics/components/auction-status-breakdown';
import { RevenueChart } from '@/features/seller-statistics/components/revenue-chart';
import {
  DATE_RANGE_PRESETS,
  formatPercent,
  getDateRangePreset,
} from '@/features/seller-statistics/components/statistics-utils';
import { TopProductsTable } from '@/features/seller-statistics/components/top-products-table';
import { getErrorMessage } from '@/lib/api-client';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/format';

export const SellerRevenueDashboard = () => {
  const [activePreset, setActivePreset] = useState(30);
  const [range, setRange] = useState(() => getDateRangePreset(30));

  const isInvalidRange = Boolean(range.fromDate && range.toDate && range.fromDate > range.toDate);

  const statsQuery = useSellerStatistics({
    range,
    queryConfig: {
      enabled: !isInvalidRange,
    },
  });

  const handleSelectPreset = (days) => {
    setActivePreset(days);
    setRange(getDateRangePreset(days));
  };

  const handleDateChange = (field, value) => {
    setActivePreset(null);
    setRange((prev) => ({ ...prev, [field]: value }));
  };

  const stats = statsQuery.data;

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumb & Header */}
      <section className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-4 xl:flex-row xl:items-end">
        <div>
          <nav
            aria-label="Đường dẫn"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#62626C]"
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
            <span className="font-semibold text-[#09080E]">Doanh thu &amp; Thống kê</span>
          </nav>
          <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
            Thống kê hiệu quả bán hàng
          </h1>
          <p className="mt-1 text-sm text-[#62626C]">
            Theo dõi tổng giá trị đơn hàng, doanh thu đã thanh toán, tỉ lệ chốt phiên và top sản
            phẩm
          </p>
        </div>

        {/* Date Range Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Chọn nhanh khoảng thời gian"
            className="inline-flex items-center rounded-lg border border-[#E5E5E9] bg-white p-1 shadow-2xs"
          >
            {DATE_RANGE_PRESETS.map((preset) => (
              <button
                key={preset.days}
                type="button"
                aria-pressed={activePreset === preset.days}
                onClick={() => handleSelectPreset(preset.days)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                  activePreset === preset.days
                    ? 'bg-[#09080E] text-white shadow-2xs'
                    : 'text-[#62626C] hover:text-[#09080E]',
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#E5E5E9] bg-white px-3 py-1.5 shadow-2xs">
            <label className="flex items-center gap-1.5 text-xs text-[#62626C]">
              <span>Từ</span>
              <input
                type="date"
                aria-label="Từ ngày"
                value={range.fromDate}
                onChange={(event) => handleDateChange('fromDate', event.target.value)}
                className="rounded border border-[#E5E5E9] bg-[#F7F7F5] px-2 py-1 text-xs font-medium text-[#09080E] focus:border-[#FE6807] focus:bg-white focus:outline-none"
              />
            </label>
            <label className="flex items-center gap-1.5 text-xs text-[#62626C]">
              <span>Đến</span>
              <input
                type="date"
                aria-label="Đến ngày"
                value={range.toDate}
                onChange={(event) => handleDateChange('toDate', event.target.value)}
                className="rounded border border-[#E5E5E9] bg-[#F7F7F5] px-2 py-1 text-xs font-medium text-[#09080E] focus:border-[#FE6807] focus:bg-white focus:outline-none"
              />
            </label>
          </div>
        </div>
      </section>

      {isInvalidRange && (
        <div
          role="alert"
          className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#B91C1C]"
        >
          Ngày bắt đầu không được lớn hơn ngày kết thúc. Vui lòng chọn lại khoảng thời gian hợp lệ.
        </div>
      )}

      {statsQuery.isLoading ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E5E5E9] bg-white py-20">
          <Spinner size="lg" />
          <p className="text-sm text-[#62626C]">Đang tải dữ liệu thống kê doanh thu...</p>
        </div>
      ) : statsQuery.isError ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E5E5E9] bg-white px-6 py-16 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C]">
            <span aria-hidden="true" className="material-symbols-outlined text-2xl">
              error_outline
            </span>
          </div>
          <p className="text-sm font-semibold text-[#09080E]">Không thể tải dữ liệu thống kê</p>
          <p className="text-xs text-[#62626C]">{getErrorMessage(statsQuery.error)}</p>
          <Button type="button" variant="outline" size="sm" onClick={() => statsQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      ) : stats ? (
        <>
          {/* 6 KPI Cards */}
          <section
            aria-label="Chỉ số hiệu quả bán hàng"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {/* 1. Tổng giá trị đơn */}
            <div className="relative overflow-hidden rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                  Tổng giá trị đơn
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF1E8] text-[#FE6807]">
                  <span aria-hidden="true" className="material-symbols-outlined text-lg">
                    payments
                  </span>
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-[#FE6807]">
                {formatCurrency(stats.totalOrderValue)}
              </p>
              <p className="mt-2 border-t border-[#F0F0F2] pt-2 text-xs text-[#62626C]">
                Tổng giá trị đơn hàng phát sinh trong kỳ
              </p>
            </div>

            {/* 2. Đã thanh toán */}
            <div className="rounded-xl border border-[#E5E5E9] border-l-4 border-l-[#16A34A] bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                  Đã thanh toán
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0FDF4] text-[#166534]">
                  <span aria-hidden="true" className="material-symbols-outlined text-lg">
                    account_balance_wallet
                  </span>
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-[#09080E]">
                {formatCurrency(stats.paidValue)}
              </p>
              <p className="mt-2 border-t border-[#F0F0F2] pt-2 text-xs text-[#62626C]">
                Giá trị đơn đã được người mua thanh toán
              </p>
            </div>

            {/* 3. Số đơn hàng */}
            <div className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                  Số đơn hàng
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F7F7F5] text-[#62626C]">
                  <span aria-hidden="true" className="material-symbols-outlined text-lg">
                    receipt_long
                  </span>
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-[#09080E]">{stats.totalOrders}</span>
                <span className="text-xs font-medium text-[#62626C]">đơn hàng</span>
              </div>
              <p className="mt-2 border-t border-[#F0F0F2] pt-2 text-xs text-[#62626C]">
                Hoàn tất:{' '}
                <span className="font-semibold text-[#166534]">{stats.completedOrders} đơn</span>
              </p>
            </div>

            {/* 4. Tỉ lệ thành công */}
            <div className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                  Tỉ lệ thành công
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0FDF4] text-[#166534]">
                  <span aria-hidden="true" className="material-symbols-outlined text-lg">
                    check_circle
                  </span>
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-[#09080E]">
                {formatPercent(stats.successRate)}
              </p>
              <p className="mt-2 border-t border-[#F0F0F2] pt-2 text-xs text-[#62626C]">
                {stats.auctionsWithWinner} / {stats.finishedAuctions} phiên kết thúc có người thắng
              </p>
            </div>

            {/* 5. Số phiên đấu giá */}
            <div className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                  Số phiên đấu giá
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F7F7F5] text-[#62626C]">
                  <span aria-hidden="true" className="material-symbols-outlined text-lg">
                    gavel
                  </span>
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-[#09080E]">
                  {stats.totalAuctions}
                </span>
                <span className="text-xs font-medium text-[#62626C]">phiên</span>
              </div>
              <p className="mt-2 border-t border-[#F0F0F2] pt-2 text-xs text-[#62626C]">
                Đang diễn ra:{' '}
                <span className="font-semibold text-[#FE6807]">{stats.activeAuctions}</span> · Đã
                kết thúc:{' '}
                <span className="font-semibold text-[#09080E]">{stats.finishedAuctions}</span>
              </p>
            </div>

            {/* 6. Số sản phẩm */}
            <div className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                  Số sản phẩm
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F7F7F5] text-[#62626C]">
                  <span aria-hidden="true" className="material-symbols-outlined text-lg">
                    inventory_2
                  </span>
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-[#09080E]">
                  {stats.totalProducts}
                </span>
                <span className="text-xs font-medium text-[#62626C]">sản phẩm</span>
              </div>
              <p className="mt-2 border-t border-[#F0F0F2] pt-2 text-xs text-[#62626C]">
                Đã phê duyệt:{' '}
                <span className="font-semibold text-[#166534]">{stats.approvedProducts}</span>
              </p>
            </div>
          </section>

          {/* Revenue by Day Chart */}
          <RevenueChart data={stats.revenueByDay} />

          {/* Bottom 2-Column Section: Auctions by Status + Top Products */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <AuctionStatusBreakdown items={stats.auctionsByStatus} />
            </div>
            <div className="lg:col-span-7">
              <TopProductsTable products={stats.topProducts} />
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
};
