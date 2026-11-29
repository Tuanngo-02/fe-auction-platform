import { Link } from 'react-router';

import { paths } from '@/config/paths';
import { useAdminAuctionResult } from '@/features/admin-auction/api/admin-auction';
import {
  Card,
  InfoRow,
  QueryState,
  StatusBadge,
} from '@/features/admin-auction/components/admin-ui';
import { AUCTION_STATUS } from '@/features/admin-auction/utils/admin-auction-meta';
import { formatCurrency } from '@/utils/format';

export const AdminAuctionResult = ({ auctionId }) => {
  const query = useAdminAuctionResult(auctionId);
  const r = query.data;

  return (
    <QueryState query={query}>
      {r && (
        <div className="space-y-6">
          <nav className="flex items-center gap-1 text-xs font-medium text-[#62626C]">
            <Link
              to={paths.adminPortal.auctionAuction.getHref(r.auctionId)}
              className="hover:text-[#FE6807]"
            >
              #AUC-{r.auctionId}
            </Link>
            <span aria-hidden="true" className="material-symbols-outlined text-sm">
              chevron_right
            </span>
            <span className="text-[#09080E]">Kết quả & đối chiếu</span>
          </nav>
          <div className="flex flex-wrap items-center gap-3 border-b border-[#E5E5E9] pb-6">
            <h1 className="text-2xl font-bold">Kết quả phiên #AUC-{r.auctionId}</h1>
            <StatusBadge map={AUCTION_STATUS} value={r.status} />
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                r.consistent ? 'bg-[#F0FDF4] text-[#166534]' : 'bg-[#FEF2F2] text-[#B91C1C]'
              }`}
            >
              <span aria-hidden="true" className="material-symbols-outlined text-base">
                {r.consistent ? 'verified' : 'error'}
              </span>
              {r.consistent ? 'Dữ liệu khớp' : 'Dữ liệu không khớp'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card title="Người thắng & giá thắng">
              {r.hasWinner ? (
                <>
                  <InfoRow label="Người thắng">{r.winnerAlias}</InfoRow>
                  <InfoRow label="Mã người dùng">#{r.winnerId}</InfoRow>
                  <InfoRow label="Lượt đặt giá thắng">#BID-{r.winningBidId}</InfoRow>
                  <InfoRow label="Giá thắng">
                    <span className="text-[#FE6807]">{formatCurrency(r.winningPrice)}</span>
                  </InfoRow>
                </>
              ) : (
                <p className="text-sm text-[#62626C]">Phiên chưa có người thắng.</p>
              )}
            </Card>
            <Card title="Đối chiếu dữ liệu">
              <InfoRow label="Tổng lượt đặt giá hợp lệ">{r.totalBids}</InfoRow>
              <InfoRow label="Giá hợp lệ cao nhất">
                {r.highestValidBid ? formatCurrency(r.highestValidBid) : '—'}
              </InfoRow>
              <InfoRow label="Đơn hàng">{r.orderId ? `#ORD-${r.orderId}` : 'Chưa tạo đơn'}</InfoRow>
              <InfoRow label="Trạng thái đơn">{r.orderStatus || '—'}</InfoRow>
              <p className="mt-3 text-xs text-[#62626C]">
                "Khớp" khi lượt thắng thuộc đúng phiên, hợp lệ và bằng giá hợp lệ cao nhất.
              </p>
            </Card>
          </div>
        </div>
      )}
    </QueryState>
  );
};
