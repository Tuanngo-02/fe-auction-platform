import { Link } from 'react-router';

import { paths } from '@/config/paths';
import { useAdminAuction } from '@/features/admin-auction/api/admin-auction';
import {
  Card,
  InfoRow,
  QueryState,
  StatusBadge,
} from '@/features/admin-auction/components/admin-ui';
import { AuctionActions } from '@/features/admin-auction/components/auction-actions';
import {
  ACTION_LABELS,
  AUCTION_STATUS,
  PRODUCT_STATUS,
} from '@/features/admin-auction/utils/admin-auction-meta';
import { formatCurrency, formatDateTime } from '@/utils/format';

export const BidTable = ({ bids = [] }) =>
  bids.length === 0 ? (
    <p className="text-sm text-[#62626C]">Chưa có lượt đặt giá.</p>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="text-[11px] uppercase tracking-wider text-[#62626C]">
            <th className="py-2">Người đặt</th>
            <th className="py-2">Số tiền</th>
            <th className="py-2">Thời gian</th>
            <th className="py-2">Hợp lệ</th>
          </tr>
        </thead>
        <tbody>
          {bids.map((b, idx) => (
            <tr key={b.bidId} className="border-t border-[#F1F1EF]">
              <td className="py-2 font-semibold">
                {b.bidderAlias}
                {idx === 0 && (
                  <span className="ml-2 rounded bg-[#FFF1E8] px-1.5 py-0.5 text-[10px] font-bold text-[#AD4300]">
                    DẪN ĐẦU
                  </span>
                )}
              </td>
              <td className="py-2 font-semibold text-[#FE6807]">{formatCurrency(b.bidAmount)}</td>
              <td className="py-2 text-[#62626C]">{formatDateTime(b.placedAt)}</td>
              <td className="py-2">{b.validityStatus === 'VALID' ? 'Hợp lệ' : b.validityStatus}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

export const AdminAuctionDetail = ({ auctionId }) => {
  const query = useAdminAuction(auctionId);
  const a = query.data;

  return (
    <QueryState query={query}>
      {a && (
        <div className="space-y-6">
          <nav className="flex items-center gap-1 text-xs font-medium text-[#62626C]">
            <Link to={paths.adminPortal.auctionAuctions.getHref()} className="hover:text-[#FE6807]">
              Danh sách phiên đấu giá
            </Link>
            <span aria-hidden="true" className="material-symbols-outlined text-sm">
              chevron_right
            </span>
            <span className="text-[#09080E]">#AUC-{a.auctionId}</span>
          </nav>
          <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-6 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold">Chi tiết phiên #AUC-{a.auctionId}</h1>
                <StatusBadge map={AUCTION_STATUS} value={a.status} />
              </div>
              <p className="mt-1 text-sm text-[#62626C]">{a.product?.productInformation}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {['ACTIVE', 'PAUSED'].includes(a.status) && (
                <Link
                  to={paths.adminPortal.auctionLive.getHref(a.auctionId)}
                  className="inline-flex h-10 items-center rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold"
                >
                  Giám sát trực tiếp
                </Link>
              )}
              {a.status === 'FINISHED' && (
                <Link
                  to={paths.adminPortal.auctionResult.getHref(a.auctionId)}
                  className="inline-flex h-10 items-center rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold"
                >
                  Kết quả & đối chiếu
                </Link>
              )}
            </div>
          </div>

          <Card title="Thao tác quản trị">
            {a.status === 'PENDING_REVIEW' && a.product?.approvalStatus !== 'APPROVED' && (
              <p className="mb-3 text-sm text-[#854D0E]">
                Sản phẩm của phiên chưa được duyệt nên chưa thể duyệt phiên.
              </p>
            )}
            <AuctionActions auction={a} />
          </Card>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Card title="Cấu hình giá & thời gian">
                <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                  <div>
                    <InfoRow label="Giá khởi điểm">{formatCurrency(a.startingPrice)}</InfoRow>
                    <InfoRow label="Giá dự trữ">
                      {a.reservePrice ? formatCurrency(a.reservePrice) : '—'}
                    </InfoRow>
                    <InfoRow label="Bước giá">{formatCurrency(a.bidIncrement)}</InfoRow>
                  </div>
                  <div>
                    <InfoRow label="Bắt đầu">{formatDateTime(a.startAt)}</InfoRow>
                    <InfoRow label="Kết thúc">{formatDateTime(a.endAt)}</InfoRow>
                    <InfoRow label="Giá hiện tại">{formatCurrency(a.currentPrice)}</InfoRow>
                  </div>
                </div>
                <p className="mt-3 text-xs text-[#62626C]">
                  {a.bidCount} lượt đặt giá hợp lệ · {a.bidderCount} người tham gia
                </p>
              </Card>
              <Card title="Lịch sử xét duyệt & can thiệp">
                {(a.moderationHistory || []).length === 0 ? (
                  <p className="text-sm text-[#62626C]">Chưa có thao tác nào.</p>
                ) : (
                  <ul className="space-y-3">
                    {a.moderationHistory.map((m, idx) => (
                      <li
                        key={`${m.actionType}-${idx}`}
                        className="rounded-lg bg-[#F7F7F5] p-3 text-sm"
                      >
                        <div className="flex flex-wrap justify-between gap-2">
                          <span className="font-semibold">
                            {ACTION_LABELS[m.actionType] || m.actionType}
                          </span>
                          <span className="text-xs text-[#62626C]">
                            {m.adminName || `Admin #${m.adminId}`} · {formatDateTime(m.actionTime)}
                          </span>
                        </div>
                        <p className="mt-1 text-[#62626C]">{m.reason || '—'}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
              <Card title="10 lượt đặt giá gần nhất">
                <BidTable bids={a.recentBids} />
              </Card>
            </div>
            <aside className="space-y-6">
              <Card title="Sản phẩm">
                {a.product?.images?.[0] && (
                  <img
                    src={a.product.images[0].imageUrl}
                    alt=""
                    className="mb-3 w-full rounded-xl border border-[#E5E5E9] object-cover"
                  />
                )}
                <InfoRow label="Mã">
                  <Link
                    to={paths.adminPortal.auctionProduct.getHref(a.product?.productId)}
                    className="text-[#FE6807]"
                  >
                    #PRD-{a.product?.productId}
                  </Link>
                </InfoRow>
                <InfoRow label="Danh mục">{a.product?.categoryName || '—'}</InfoRow>
                <InfoRow label="Kiểm duyệt">
                  <StatusBadge map={PRODUCT_STATUS} value={a.product?.approvalStatus} />
                </InfoRow>
                <InfoRow label="Người bán">{a.seller?.fullName || '—'}</InfoRow>
              </Card>
              <Card title="Cảnh báo bất thường">
                {(a.fraudAlerts || []).length === 0 ? (
                  <p className="text-sm text-[#62626C]">Không có cảnh báo.</p>
                ) : (
                  <ul className="space-y-2">
                    {a.fraudAlerts.map((f) => (
                      <li
                        key={f.alertId}
                        className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#7F1D1D]"
                      >
                        <p className="font-semibold">#ALT-{f.alertId}</p>
                        <p className="mt-1">{f.abnormalBehavior}</p>
                        <p className="mt-1 text-[#B91C1C]/70">{formatDateTime(f.createdAt)}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </aside>
          </div>
        </div>
      )}
    </QueryState>
  );
};
