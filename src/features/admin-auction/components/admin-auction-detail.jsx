import { Link } from 'react-router';

import { paths } from '@/config/paths';
import {
  useAdminAuction,
  useModerateAuction,
  useSupplementRequest,
} from '@/features/admin-auction/api/admin-auction';
import { QueryState, StatusBadge } from '@/features/admin-auction/components/admin-ui';
import { AuctionActions } from '@/features/admin-auction/components/auction-actions';
import {
  DecisionPanel,
  MoneyTile,
  Pill,
  SectionCard,
  SellerProfileCard,
} from '@/features/admin-auction/components/review-ui';
import { ACTION_LABELS, AUCTION_STATUS } from '@/features/admin-auction/utils/admin-auction-meta';
import {
  AUCTION_TYPE_LABELS,
  depositOf,
  percentOf,
  toNumber,
} from '@/features/admin-auction/utils/review-utils';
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

const formatTime = (iso) => {
  if (!iso) return { time: '—', date: '' };
  const d = new Date(iso);
  const opts = { timeZone: 'Asia/Ho_Chi_Minh' };
  return {
    time: d.toLocaleTimeString('vi-VN', { ...opts, hour: '2-digit', minute: '2-digit' }),
    date: d.toLocaleDateString('vi-VN', {
      ...opts,
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }),
  };
};

export const AdminAuctionDetail = ({ auctionId }) => {
  const query = useAdminAuction(auctionId);
  const moderate = useModerateAuction();
  const supplement = useSupplementRequest();
  const a = query.data;

  const product = a?.product || {};
  const start = toNumber(a?.startingPrice);
  const reserve = toNumber(a?.reservePrice);
  const increment = toNumber(a?.bidIncrement);
  const reserveValid = reserve === null || reserve >= start;
  const startTime = formatTime(a?.startAt);
  const endTime = formatTime(a?.endAt);
  const productApproved = product.approvalStatus === 'APPROVED';
  const meta = [product.brand, product.manufactureYear, product.origin].filter(Boolean).join(' • ');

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
          <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-5 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold">
                {a.status === 'PENDING_REVIEW' ? 'Xét duyệt phiên' : 'Chi tiết phiên'} #AUC-
                {a.auctionId}
              </h1>
              <StatusBadge map={AUCTION_STATUS} value={a.status} />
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

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <SectionCard
                icon="inventory_2"
                title="Hiện vật được đấu giá"
                badge={
                  <span className="text-xs text-[#62626C]">
                    Mã hiện vật: #PRD-{product.productId}
                  </span>
                }
              >
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="h-36 w-full shrink-0 overflow-hidden rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] sm:w-44">
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0].imageUrl}
                        alt={product.productName || ''}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-xs text-[#9E9EA7]">
                        Chưa có ảnh
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <p className="text-lg font-bold text-[#09080E]">
                      {product.productName || `Sản phẩm #PRD-${product.productId}`}
                    </p>
                    <p className="text-xs text-[#62626C]">
                      SKU: #PRD-{product.productId}
                      {meta && ` • ${meta}`}
                      {product.categoryName && ` • ${product.categoryName}`}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Pill
                        tone={productApproved ? 'green' : 'amber'}
                        icon={productApproved ? 'check_circle' : 'pending'}
                      >
                        {productApproved
                          ? 'Sản phẩm đã được duyệt thẩm định'
                          : 'Sản phẩm chưa được duyệt thẩm định'}
                      </Pill>
                      <Pill
                        tone={product.aiCheckStatus === 'PASSED' ? 'green' : 'red'}
                        icon="smart_toy"
                      >
                        {product.aiCheckStatus === 'PASSED'
                          ? 'AI Vision: ảnh hợp lệ · Không can thiệp ảnh'
                          : 'AI Vision: ảnh chưa đạt kiểm tra'}
                      </Pill>
                      {product.conditionLabel && <Pill>{product.conditionLabel}</Pill>}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                      <span className="text-[#62626C]">
                        {product.images?.length || 0} ảnh thực tế
                      </span>
                      <Link
                        to={paths.adminPortal.auctionProduct.getHref(product.productId)}
                        className="inline-flex items-center gap-1 font-semibold text-[#FE6807]"
                      >
                        Xem hồ sơ thẩm định
                        <span aria-hidden="true" className="material-symbols-outlined text-sm">
                          open_in_new
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              </SectionCard>

              <SectionCard
                icon="payments"
                title="Cấu hình thông số tài chính & Bước giá"
                badge={
                  <Pill tone="orange">{AUCTION_TYPE_LABELS[a.auctionType] || a.auctionType}</Pill>
                }
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <MoneyTile label="Giá khởi điểm (Starting Bid)" icon="sell" value={start}>
                    Mức giá thấp nhất có thể đặt
                  </MoneyTile>
                  <MoneyTile
                    label="Giá bảo lưu (Reserve Price)"
                    icon="lock"
                    value={reserve}
                    badge={
                      reserve !== null && (
                        <Pill tone={reserveValid ? 'green' : 'red'}>
                          {reserveValid ? '✓ Hợp lệ (Reserve ≥ Start)' : '✕ Reserve < Start'}
                        </Pill>
                      )
                    }
                  >
                    {reserve !== null
                      ? `${reserve - start >= 0 ? '+' : ''}${formatCurrency(reserve - start)} so với giá khởi điểm`
                      : 'Không đặt giá bảo lưu'}
                  </MoneyTile>
                  <MoneyTile
                    label="Bước giá tối thiểu (Bid Increment)"
                    icon="trending_up"
                    value={increment}
                    valueClassName="text-[#FE6807]"
                  >
                    Tỷ lệ {percentOf(increment, start) ?? '—'}% giá khởi điểm
                  </MoneyTile>
                  <MoneyTile
                    label="Tiền đặt cọc (Escrow Deposit)"
                    icon="account_balance"
                    value={depositOf(start)}
                  >
                    Khóa tự động 10% giá khởi điểm khi bidder tham gia
                  </MoneyTile>
                </div>
                {reserve !== null && (
                  <p className="mt-4 flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#854D0E]">
                    <span aria-hidden="true" className="material-symbols-outlined text-base">
                      info
                    </span>
                    <span>
                      <strong>Ghi chú bảo mật:</strong> Giá bảo lưu ({formatCurrency(reserve)}) được
                      ẩn với người tham gia đấu giá trong suốt thời gian diễn ra phiên. Phiên chỉ
                      chốt thành công khi giá cao nhất ≥ giá bảo lưu.
                    </span>
                  </p>
                )}
              </SectionCard>

              <SectionCard
                icon="schedule"
                title="Lịch trình & Cơ chế kiểm soát phiên"
                badge={<span className="text-xs text-[#62626C]">Múi giờ: GMT+7 (Hà Nội)</span>}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    {
                      icon: 'event',
                      label: 'Thời điểm mở sàn',
                      t: startTime,
                      hint: 'Tự động kích hoạt khi tới giờ',
                    },
                    {
                      icon: 'event_busy',
                      label: 'Thời điểm kết thúc dự kiến',
                      t: endTime,
                      hint: `Thời lượng: ${a.durationHours ?? '—'} giờ mở bid`,
                    },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-start gap-3 rounded-xl border border-[#E5E5E9] p-4"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFF1E8] text-[#FE6807]">
                        <span aria-hidden="true" className="material-symbols-outlined">
                          {row.icon}
                        </span>
                      </span>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#62626C]">
                          {row.label}
                        </p>
                        <p className="text-lg font-bold text-[#09080E]">
                          {row.t.time} • {row.t.date}
                        </p>
                        <p className="text-xs text-[#62626C]">{row.hint}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs italic text-[#62626C]">
                  * Hệ thống tự kích hoạt phiên lúc {startTime.time} {startTime.date} theo giờ máy
                  chủ; không mở sớm hơn dù phiên đã được phê duyệt. Hiện có {a.bidCount ?? 0} lượt
                  đặt giá hợp lệ từ {a.bidderCount ?? 0} người tham gia.
                </p>
              </SectionCard>

              <SectionCard icon="history" title="Lịch sử xét duyệt & can thiệp">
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
              </SectionCard>

              {(a.recentBids || []).length > 0 && (
                <SectionCard icon="format_list_numbered" title="10 lượt đặt giá gần nhất">
                  <BidTable bids={a.recentBids} />
                </SectionCard>
              )}
            </div>

            <aside className="space-y-6 lg:col-span-4">
              <SellerProfileCard seller={a.seller} />

              {a.status === 'PENDING_REVIEW' ? (
                <DecisionPanel
                  title="Quyết định xét duyệt phiên đấu giá"
                  confirmText="Tôi đã thẩm tra các thông số giá khởi điểm, bước giá, tiền cọc và lịch trình mở sàn."
                  approveLabel="Phê duyệt phiên đấu giá"
                  supplementLabel="Yêu cầu chỉnh sửa thông số"
                  rejectLabel="Từ chối mở phiên"
                  approveDisabledReason={
                    productApproved
                      ? null
                      : 'Sản phẩm của phiên chưa được duyệt nên chưa thể duyệt phiên.'
                  }
                  isLoading={moderate.isPending || supplement.isPending}
                  onApprove={(note) =>
                    moderate.mutate({
                      auctionId: a.auctionId,
                      decision: 'APPROVE',
                      reason: note || undefined,
                    })
                  }
                  onSupplement={(note) =>
                    supplement.mutate({
                      targetType: 'AUCTION',
                      targetId: a.auctionId,
                      content: note,
                    })
                  }
                  onReject={(note) =>
                    moderate.mutate({ auctionId: a.auctionId, decision: 'REJECT', reason: note })
                  }
                  footnote="Quyết định phê duyệt sẽ được thông báo tới Người bán và ghi vào lịch sử xét duyệt."
                />
              ) : (
                <SectionCard icon="admin_panel_settings" title="Thao tác quản trị">
                  <AuctionActions auction={a} />
                </SectionCard>
              )}

              {(a.fraudAlerts || []).length > 0 && (
                <SectionCard icon="warning" title="Cảnh báo bất thường">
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
                </SectionCard>
              )}
            </aside>
          </div>
        </div>
      )}
    </QueryState>
  );
};
