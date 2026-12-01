import { Link } from 'react-router';

import { Head } from '@/components/seo/head';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useMyBids } from '@/features/bidding/api/bidding-api';
import { formatCurrency, formatDateTime } from '@/utils/format';

const BidHistoryRoute = () => {
  const query = useMyBids();
  const items = query.data?.items || [];

  return (
    <div className="space-y-6">
      <Head title="Lịch sử đấu giá cá nhân" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#09080E]">Lịch sử đấu giá cá nhân</h1>
          <p className="mt-1 text-sm text-[#62626C]">
            Danh sách toàn bộ các lượt trả giá đã ghi nhận của tài khoản.
          </p>
        </div>
        <Link
          to={paths.app.profile.getHref()}
          className="rounded-lg border border-[#E5E5E9] bg-white px-4 py-2 text-sm font-semibold text-[#09080E] hover:bg-[#F7F7F5]"
        >
          Về hồ sơ cá nhân
        </Link>
      </div>

      {query.isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Spinner size="lg" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E5E5E9] bg-white p-10 text-center text-sm text-[#62626C]">
          Bạn chưa thực hiện lượt đặt giá nào.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E5E5E9] bg-[#F7F7F5] text-xs uppercase text-[#62626C]">
              <tr>
                <th className="px-4 py-3">Mã lượt</th>
                <th className="px-4 py-3">Phiên</th>
                <th className="px-4 py-3">Số tiền đặt</th>
                <th className="px-4 py-3">Thời gian</th>
                <th className="px-4 py-3">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E9]">
              {items.map((b) => (
                <tr key={b.bidId} className="hover:bg-[#FAFAF8]">
                  <td className="px-4 py-3 font-mono text-xs font-bold">#{b.bidId}</td>
                  <td className="px-4 py-3">
                    <Link
                      to={paths.auction.getHref(b.auctionId)}
                      className="font-semibold text-[#09080E] hover:text-[#FE6807]"
                    >
                      Phiên #AUC-{b.auctionId}
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-[#AD4300]">
                    {formatCurrency(b.bidAmount)}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#62626C]">{formatDateTime(b.placedAt)}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#166534]">
                      {b.validityStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default BidHistoryRoute;
