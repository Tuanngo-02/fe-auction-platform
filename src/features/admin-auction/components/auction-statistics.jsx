import { useState } from 'react';

import { useAuctionStatistics } from '@/features/admin-auction/api/admin-auction';
import { Card, PageHeader, QueryState } from '@/features/admin-auction/components/admin-ui';
import {
  AUCTION_STATUS,
  PRODUCT_STATUS,
  defaultRange,
  getMeta,
} from '@/features/admin-auction/utils/admin-auction-meta';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

const Kpi = ({ label, value, icon }) => (
  <div className="rounded-2xl border border-[#E5E5E9] bg-white p-5 shadow-xs">
    <div className="flex items-center justify-between">
      <p className="text-xs font-bold uppercase tracking-wider text-[#62626C]">{label}</p>
      <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
        {icon}
      </span>
    </div>
    <p className="mt-2 text-2xl font-bold text-[#09080E]">{value}</p>
  </div>
);

const Breakdown = ({ data = {}, map }) => {
  const entries = Object.entries(data);
  const total = entries.reduce((sum, [, v]) => sum + Number(v), 0);
  if (entries.length === 0) return <p className="text-sm text-[#62626C]">Không có dữ liệu.</p>;
  return (
    <ul className="space-y-2.5">
      {entries.map(([key, value]) => {
        const pct = total ? Math.round((Number(value) / total) * 100) : 0;
        return (
          <li key={key}>
            <div className="mb-1 flex justify-between text-sm">
              <span>{getMeta(map, key).label}</span>
              <span className="font-semibold">
                {value} <span className="text-xs text-[#62626C]">({pct}%)</span>
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#F4F4F2]">
              <div className="h-2 rounded-full bg-[#FE6807]" style={{ width: `${pct}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
};

export const AuctionsByDayChart = ({ data = [] }) => {
  const max = Math.max(1, ...data.map((d) => Number(d.count)));
  return (
    <div className="flex h-48 items-end gap-1" role="img" aria-label="Biểu đồ số phiên theo ngày">
      {data.map((d) => (
        <div key={d.date} className="group flex flex-1 flex-col items-center justify-end">
          <span className="mb-1 hidden text-[10px] font-bold text-[#09080E] group-hover:block">
            {d.count}
          </span>
          <div
            title={`${d.date}: ${d.count} phiên`}
            className={cn(
              'w-full rounded-t',
              Number(d.count) > 0 ? 'bg-[#FE6807]' : 'bg-[#F4F4F2]',
            )}
            style={{ height: `${Math.max(4, (Number(d.count) / max) * 100)}%` }}
          />
        </div>
      ))}
    </div>
  );
};

export const AuctionStatistics = () => {
  const [range, setRange] = useState(() => defaultRange(30));
  const [draft, setDraft] = useState(range);
  const query = useAuctionStatistics(range);
  const s = query.data;

  const quick = (days) => {
    const r = defaultRange(days);
    setDraft(r);
    setRange(r);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Thống kê hoạt động đấu giá"
        description="Số liệu sản phẩm, phiên, lượt đặt giá, cảnh báo và đơn hàng theo khoảng thời gian."
        actions={[7, 30, 90].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => quick(d)}
            className="h-9 rounded-lg border border-[#E5E5E9] bg-white px-3 text-xs font-semibold hover:border-[#FE6807]"
          >
            {d} ngày
          </button>
        ))}
      />
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.fromDate && draft.toDate) setRange(draft);
        }}
      >
        {['fromDate', 'toDate'].map((key) => (
          <label key={key} className="text-xs text-[#62626C]">
            {key === 'fromDate' ? 'Từ ngày' : 'Đến ngày'}
            <input
              type="date"
              value={draft[key]}
              onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
              className="mt-1 block h-10 rounded-lg border border-[#E5E5E9] bg-white px-3 text-sm"
            />
          </label>
        ))}
        <button
          type="submit"
          className="h-10 rounded-lg bg-[#09080E] px-4 text-sm font-semibold text-white"
        >
          Xem thống kê
        </button>
      </form>
      <QueryState query={query}>
        {s && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Kpi label="Sản phẩm mới" value={s.totalProducts} icon="inventory_2" />
              <Kpi label="Phiên đấu giá" value={s.totalAuctions} icon="gavel" />
              <Kpi label="Lượt đặt giá" value={s.totalBids} icon="trending_up" />
              <Kpi
                label="Giá trị đơn hàng"
                value={formatCurrency(s.totalOrderValue)}
                icon="payments"
              />
              <Kpi label="Đơn hàng" value={s.totalOrders} icon="receipt_long" />
              <Kpi label="Cảnh báo bất thường" value={s.totalAlerts} icon="warning" />
              <Kpi label="Báo cáo vi phạm" value={s.totalReports} icon="flag" />
              <Kpi label="Cập nhật lúc" value={formatDateTime(s.calculatedAt)} icon="schedule" />
            </div>
            <Card title="Số phiên bắt đầu theo ngày">
              <AuctionsByDayChart data={s.auctionsByDay} />
              <div className="mt-2 flex justify-between text-[11px] text-[#62626C]">
                <span>{range.fromDate}</span>
                <span>{range.toDate}</span>
              </div>
            </Card>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <Card title="Phiên theo trạng thái">
                <Breakdown data={s.auctionsByStatus} map={AUCTION_STATUS} />
              </Card>
              <Card title="Sản phẩm theo kiểm duyệt">
                <Breakdown data={s.productsByApproval} map={PRODUCT_STATUS} />
              </Card>
              <Card title="Danh mục nhiều phiên nhất">
                {(s.topCategories || []).length === 0 ? (
                  <p className="text-sm text-[#62626C]">Không có dữ liệu.</p>
                ) : (
                  <ol className="space-y-2 text-sm">
                    {s.topCategories.map((c, idx) => (
                      <li key={c.categoryName} className="flex justify-between">
                        <span>
                          {idx + 1}. {c.categoryName}
                        </span>
                        <span className="font-semibold">{c.auctionCount} phiên</span>
                      </li>
                    ))}
                  </ol>
                )}
              </Card>
            </div>
          </div>
        )}
      </QueryState>
    </div>
  );
};
