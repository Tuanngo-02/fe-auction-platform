import { Link } from 'react-router';

import { Head } from '@/components/seo/head';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useMyAuctionResults } from '@/features/bidding/api/bidding-api';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/format';

const AuctionResultsRoute = () => {
  const query = useMyAuctionResults();
  const results = Array.isArray(query.data) ? query.data : [];

  return (
    <div className="space-y-6">
      <Head title="Kết quả đấu giá của tôi" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#09080E]">Kết quả đấu giá của tôi</h1>
          <p className="mt-1 text-sm text-[#62626C]">
            Tổng hợp các phiên đã chốt kết quả thắng/thua và trạng thái đơn hàng thanh toán.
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
      ) : results.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E5E5E9] bg-white p-10 text-center text-sm text-[#62626C]">
          Chưa có phiên nào đã chốt kết quả trong danh sách tham gia của bạn.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {results.map((r) => (
            <div
              key={r.auctionId}
              className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-[#E5E5E9] pb-3">
                <Link
                  to={paths.auction.getHref(r.auctionId)}
                  className="font-mono text-sm font-bold text-[#09080E] hover:text-[#FE6807]"
                >
                  Phiên #AUC-{r.auctionId}
                </Link>
                <span
                  className={cn(
                    'rounded-full px-3 py-0.5 text-xs font-bold',
                    r.isWinner ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-slate-100 text-slate-600',
                  )}
                >
                  {r.isWinner ? 'THẮNG ĐẤU GIÁ' : 'CHƯA THẮNG'}
                </span>
              </div>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#62626C]">Giá trúng phiên:</span>
                  <strong className="font-mono text-[#AD4300]">
                    {r.winningBidAmount ? formatCurrency(r.winningBidAmount) : '—'}
                  </strong>
                </div>
                {r.isWinner && (
                  <div className="flex justify-between">
                    <span className="text-[#62626C]">Trạng thái đơn hàng:</span>
                    <span className="font-semibold text-[#09080E]">
                      {r.orderId ? `#ORD-${r.orderId} (${r.paymentStatus})` : 'Đang tạo đơn'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AuctionResultsRoute;
