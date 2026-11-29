import { useState } from 'react';

import {
  formatCompactVnd,
  formatShortDate,
} from '@/features/seller-statistics/components/statistics-utils';
import { formatCurrency } from '@/utils/format';

const CHART_HEIGHT = 240;
const PADDING_TOP = 16;
const PADDING_BOTTOM = 36;
const PADDING_LEFT = 64;
const PADDING_RIGHT = 16;

export const RevenueChart = ({ data = [] }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!data || data.length === 0) {
    return (
      <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
        <div className="mb-4 flex items-center gap-2 border-b border-[#F0F0F2] pb-4">
          <span aria-hidden="true" className="material-symbols-outlined text-xl text-[#FE6807]">
            bar_chart
          </span>
          <h2 className="text-base font-bold text-[#09080E]">Biểu đồ doanh thu theo ngày</h2>
        </div>
        <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
          <span aria-hidden="true" className="material-symbols-outlined text-3xl text-[#9E9EA7]">
            show_chart
          </span>
          <p className="text-sm font-medium text-[#62626C]">
            Chưa có dữ liệu doanh thu trong khoảng thời gian đã chọn.
          </p>
        </div>
      </section>
    );
  }

  const values = data.map((item) => Number(item.orderValue) || 0);
  const maxValue = Math.max(...values, 0);
  const safeMax = maxValue > 0 ? maxValue : 1;

  const peakItem = data.reduce(
    (best, item) => ((Number(item.orderValue) || 0) > (Number(best?.orderValue) || 0) ? item : best),
    data[0],
  );
  const totalOrdersInPeriod = data.reduce((sum, item) => sum + (Number(item.orderCount) || 0), 0);
  const activeDaysCount = data.filter((item) => (Number(item.orderValue) || 0) > 0).length;

  const plotHeight = CHART_HEIGHT - PADDING_TOP - PADDING_BOTTOM;
  const minSlotWidth = data.length > 35 ? 18 : data.length > 14 ? 28 : 56;
  const chartWidth = Math.max(640, PADDING_LEFT + PADDING_RIGHT + data.length * minSlotWidth);
  const plotWidth = chartWidth - PADDING_LEFT - PADDING_RIGHT;
  const slotWidth = plotWidth / data.length;
  const barWidth = Math.max(8, Math.min(36, slotWidth * 0.6));

  const gridSteps = 4;
  const labelInterval = Math.max(1, Math.ceil(data.length / 10));
  const hoveredItem = hoveredIndex !== null ? data[hoveredIndex] : null;

  return (
    <section className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
      <div className="mb-5 flex flex-col justify-between gap-3 border-b border-[#F0F0F2] pb-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-[#09080E]">Biểu đồ doanh thu theo ngày</h2>
          <p className="mt-0.5 text-xs text-[#62626C]">
            {totalOrdersInPeriod} đơn hàng trong kỳ · {activeDaysCount} ngày phát sinh doanh thu
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#62626C]">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs bg-[#FE6807]" />
            <span>Giá trị đơn (VND)</span>
          </div>
          {hoveredItem && (
            <div className="rounded-lg border border-[#FED7AA] bg-[#FFF1E8] px-2.5 py-1 text-xs font-semibold text-[#09080E]">
              {formatShortDate(hoveredItem.date)}: {formatCurrency(hoveredItem.orderValue)} (
              {hoveredItem.orderCount ?? 0} đơn)
            </div>
          )}
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <svg
          role="img"
          aria-label="Biểu đồ cột doanh thu theo ngày"
          viewBox={`0 0 ${chartWidth} ${CHART_HEIGHT}`}
          className="h-[240px] w-full min-w-[540px]"
        >
          {/* Y-axis grid lines & ticks */}
          {Array.from({ length: gridSteps + 1 }, (_, step) => {
            const ratio = step / gridSteps;
            const y = PADDING_TOP + plotHeight * (1 - ratio);
            const tickValue = maxValue > 0 ? maxValue * ratio : 0;
            return (
              <g key={step}>
                <line
                  x1={PADDING_LEFT}
                  x2={chartWidth - PADDING_RIGHT}
                  y1={y}
                  y2={y}
                  stroke={step === 0 ? '#E5E5E9' : '#F0F0F2'}
                  strokeWidth="1"
                />
                <text
                  x={PADDING_LEFT - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#62626C"
                  fontSize="11"
                >
                  {formatCompactVnd(tickValue)}
                </text>
              </g>
            );
          })}

          {/* Bars & X-axis labels */}
          {data.map((item, index) => {
            const val = Number(item.orderValue) || 0;
            const barHeight = maxValue > 0 ? (val / safeMax) * plotHeight : 0;
            const x = PADDING_LEFT + index * slotWidth + (slotWidth - barWidth) / 2;
            const y = PADDING_TOP + plotHeight - barHeight;
            const isHovered = hoveredIndex === index;
            const isPeak = maxValue > 0 && val === maxValue;
            const showLabel = index % labelInterval === 0 || index === data.length - 1;

            return (
              <g
                key={item.date || index}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="cursor-pointer"
              >
                <title>
                  {`${item.date}: ${formatCurrency(val)} (${item.orderCount ?? 0} đơn)`}
                </title>
                {/* Invisible hit area */}
                <rect
                  x={PADDING_LEFT + index * slotWidth}
                  y={PADDING_TOP}
                  width={slotWidth}
                  height={plotHeight}
                  fill="transparent"
                />
                <rect
                  x={x}
                  y={barHeight > 0 ? Math.min(y, PADDING_TOP + plotHeight - 2) : PADDING_TOP + plotHeight}
                  width={barWidth}
                  height={barHeight > 0 ? Math.max(2, barHeight) : 0}
                  rx="4"
                  fill={isHovered ? '#e05600' : isPeak ? '#FE6807' : '#FE6807'}
                  fillOpacity={isHovered || isPeak ? 1 : 0.78}
                />
                {showLabel && (
                  <text
                    x={PADDING_LEFT + index * slotWidth + slotWidth / 2}
                    y={CHART_HEIGHT - 12}
                    textAnchor="middle"
                    fill={isHovered ? '#09080E' : '#62626C'}
                    fontWeight={isHovered ? '700' : '500'}
                    fontSize="11"
                  >
                    {formatShortDate(item.date)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {maxValue > 0 && peakItem && (
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#F0F0F2] pt-4 text-center sm:grid-cols-3">
          <div className="rounded-lg bg-[#F7F7F5] px-3 py-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#62626C]">
              Ngày doanh thu cao nhất
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#09080E]">
              {formatShortDate(peakItem.date)} ({formatCurrency(peakItem.orderValue)})
            </p>
          </div>
          <div className="rounded-lg bg-[#F7F7F5] px-3 py-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#62626C]">
              Tổng số đơn trong biểu đồ
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#09080E]">{totalOrdersInPeriod} đơn</p>
          </div>
          <div className="rounded-lg bg-[#F7F7F5] px-3 py-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#62626C]">
              Số ngày có đơn hàng
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#09080E]">
              {activeDaysCount} / {data.length} ngày
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
