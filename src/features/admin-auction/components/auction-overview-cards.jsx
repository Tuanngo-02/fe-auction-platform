import { Link } from 'react-router';

import { paths } from '@/config/paths';
import { useAdminAuctionOverview } from '@/features/admin-auction/api/admin-auction';

const cards = (o) => [
  {
    label: 'Sản phẩm chờ duyệt',
    value: o.pendingProducts,
    icon: 'fact_check',
    to: paths.adminPortal.auctionProducts.getHref(),
  },
  {
    label: 'Phiên chờ duyệt',
    value: o.pendingAuctions,
    icon: 'pending_actions',
    to: paths.adminPortal.auctionAuctions.getHref(),
  },
  {
    label: 'Phiên đang diễn ra',
    value: o.activeAuctions,
    icon: 'gavel',
    to: paths.adminPortal.auctionAuctions.getHref(),
  },
  {
    label: 'Phiên tạm dừng',
    value: o.pausedAuctions,
    icon: 'pause_circle',
    to: paths.adminPortal.auctionAuctions.getHref(),
  },
  {
    label: 'Cảnh báo bất thường',
    value: o.openAlerts,
    icon: 'warning',
    to: paths.adminPortal.fraudAlerts.getHref(),
  },
  {
    label: 'Báo cáo 7 ngày qua',
    value: o.reportsLast7Days,
    icon: 'flag',
    to: paths.adminPortal.reports.getHref(),
  },
];

export const AuctionOverviewCards = () => {
  const query = useAdminAuctionOverview();
  const o = query.data;
  if (!o) return null;
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
      {cards(o).map((c) => (
        <Link
          key={c.label}
          to={c.to}
          className="rounded-2xl border border-[#E5E5E9] bg-white p-4 shadow-xs transition hover:border-[#FE6807]/60"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
            {c.icon}
          </span>
          <p className="mt-2 text-2xl font-bold text-[#09080E]">{c.value ?? 0}</p>
          <p className="text-xs text-[#62626C]">{c.label}</p>
        </Link>
      ))}
    </div>
  );
};
