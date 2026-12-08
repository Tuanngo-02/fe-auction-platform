import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { paths } from '@/config/paths';
import {
  useModerateProduct,
  useModerationProduct,
  useSupplementRequest,
} from '@/features/admin-auction/api/admin-auction';
import { QueryState, StatusBadge } from '@/features/admin-auction/components/admin-ui';
import { ReasonDialog } from '@/features/admin-auction/components/reason-dialog';
import {
  DecisionPanel,
  FieldTile,
  FormattedText,
  MoneyTile,
  Pill,
  SectionCard,
  SellerProfileCard,
} from '@/features/admin-auction/components/review-ui';
import {
  ACTION_LABELS,
  AI_STATUS,
  AUCTION_STATUS,
  PRODUCT_STATUS,
} from '@/features/admin-auction/utils/admin-auction-meta';
import {
  AUCTION_TYPE_LABELS,
  depositOf,
  originAndYear,
  percentOf,
  toNumber,
} from '@/features/admin-auction/utils/review-utils';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

const ProposedAuction = ({ auction }) => {
  if (!auction) {
    return (
      <SectionCard icon="payments" title="Cấu trúc tài chính đề xuất phiên đấu giá">
        <p className="text-sm text-[#62626C]">
          Người bán chưa đề xuất cấu hình phiên đấu giá cho sản phẩm này.
        </p>
      </SectionCard>
    );
  }
  const start = toNumber(auction.startingPrice);
  const reserve = toNumber(auction.reservePrice);
  const incrementPct = percentOf(auction.bidIncrement, start);
  return (
    <SectionCard
      icon="payments"
      title="Cấu trúc tài chính đề xuất phiên đấu giá"
      badge={
        <Pill>
          Hình thức: {AUCTION_TYPE_LABELS[auction.auctionType] || auction.auctionType || '—'}
        </Pill>
      }
    >
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MoneyTile label="Giá khởi điểm (Start)" value={start}>
          Mức giá mở phiên
        </MoneyTile>
        <MoneyTile
          label="Giá bảo lưu (Reserve)"
          icon="lock"
          value={reserve}
          highlight
          valueClassName="text-[#AD4300]"
        >
          {reserve ? 'Bí mật với Bidder' : 'Không đặt giá bảo lưu'}
        </MoneyTile>
        <MoneyTile label="Bước giá tối thiểu" value={toNumber(auction.bidIncrement)}>
          {incrementPct !== null ? `${incrementPct}% giá mở` : '—'}
        </MoneyTile>
        <MoneyTile label="Tiền cọc tham gia" value={depositOf(start)}>
          <span className="font-semibold text-[#16A34A]">10% giá khởi điểm</span>
        </MoneyTile>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-[#FAFAF8] p-3 text-sm sm:grid-cols-2">
        <p>
          <span className="text-[#62626C]">Thời lượng phiên: </span>
          <strong>{auction.durationHours ? `${auction.durationHours} giờ` : '—'}</strong>
        </p>
        <p>
          <span className="text-[#62626C]">Thời điểm mở phiên: </span>
          <strong>
            {auction.startMode === 'AFTER_APPROVAL'
              ? 'Ngay sau khi duyệt'
              : formatDateTime(auction.startAt)}
          </strong>
        </p>
        {auction.source === 'AUCTION' && auction.auctionId && (
          <p className="sm:col-span-2">
            <span className="text-[#62626C]">Phiên liên kết: </span>
            <Link
              to={paths.adminPortal.auctionAuction.getHref(auction.auctionId)}
              className="font-semibold text-[#FE6807]"
            >
              #AUC-{auction.auctionId}
            </Link>{' '}
            <StatusBadge map={AUCTION_STATUS} value={auction.status} />
          </p>
        )}
      </div>
    </SectionCard>
  );
};

export const ProductModerationDetail = ({ productId }) => {
  const query = useModerationProduct(productId);
  const moderate = useModerateProduct();
  const supplement = useSupplementRequest();
  const [dialog, setDialog] = useState(null);
  const [activeImage, setActiveImage] = useState(0);

  const p = query.data;
  const isPending = p?.approvalStatus === 'PENDING';
  const aiPassed = p?.aiCheckStatus === 'PASSED' || p?.aiCheckStatus === 'NEEDS_REVIEW';
  const images = p?.images || [];
  const current = images[activeImage] || images[0];
  const suspicious = images.filter((i) => i.isAiGenerated).length;
  const reviewImages = images.filter((i) => i.needsManualReview);

  return (
    <QueryState query={query}>
      {p && (
        <div className="space-y-6">
          <nav className="flex items-center gap-1 text-xs font-medium text-[#62626C]">
            <Link to={paths.adminPortal.auctionProducts.getHref()} className="hover:text-[#FE6807]">
              Kiểm duyệt sản phẩm
            </Link>
            <span aria-hidden="true" className="material-symbols-outlined text-sm">
              chevron_right
            </span>
            <span className="text-[#09080E]">#PRD-{p.productId}</span>
          </nav>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <section className="rounded-2xl border border-[#E5E5E9] bg-white p-5 shadow-[0_1px_2px_rgba(9,8,14,0.04)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#FE6807]">
                    Hồ sơ thẩm định mã #PRD-{p.productId}
                  </p>
                  <StatusBadge map={PRODUCT_STATUS} value={p.approvalStatus} />
                </div>
                <h1 className="mt-2 text-2xl font-bold leading-tight text-[#09080E]">
                  {p.productName || `Sản phẩm #PRD-${p.productId}`}
                </h1>
                <p className="mt-1 text-xs text-[#62626C]">
                  Gửi thẩm định lúc {formatDateTime(p.createdAt)}
                </p>

                <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 rounded-xl border border-[#F1F1EF] bg-[#FAFAF8] p-4 sm:grid-cols-2">
                  <FieldTile label="Danh mục giám định">{p.categoryName}</FieldTile>
                  <FieldTile
                    label="Tình trạng bảo tồn"
                    icon="check_circle"
                    valueClassName="text-[#16A34A]"
                  >
                    {p.conditionLabel
                      ? `${p.conditionLabel}${p.conditionDescription ? ` (${p.conditionDescription})` : ''}`
                      : p.condition}
                  </FieldTile>
                  <FieldTile label="Xuất xứ & niên đại">
                    {originAndYear(p.origin, p.manufactureYear)}
                  </FieldTile>
                  <FieldTile label="Thương hiệu / Nghệ nhân">{p.brand}</FieldTile>
                  <FieldTile label="Hình ảnh thực tế">
                    {images.length} ảnh
                    {reviewImages.length > 0
                      ? ` · ${reviewImages.length} ảnh cần xem xét (>60% AI)`
                      : ''}
                    {suspicious ? ` · ${suspicious} ảnh nghi tạo bởi AI` : ''}
                  </FieldTile>
                  <FieldTile label="Kiểm tra AI">
                    <StatusBadge map={AI_STATUS} value={p.aiCheckStatus} />
                  </FieldTile>
                </div>

                <div className="mt-6">
                  <h2 className="flex items-center gap-2 border-b border-[#F1F1EF] pb-2 text-sm font-bold text-[#09080E]">
                    <span aria-hidden="true" className="material-symbols-outlined text-lg">
                      notes
                    </span>
                    Mô tả chi tiết từ Người bán
                  </h2>
                  <FormattedText
                    text={p.description || p.productInformation}
                    className="mt-3 text-sm leading-6 text-[#3A3A44]"
                  />
                </div>
              </section>

              <ProposedAuction auction={p.proposedAuction} />

              <SectionCard
                icon="history"
                title="Lịch sử kiểm duyệt"
                badge={
                  <Link
                    to={paths.adminPortal.moderationHistory.getHref()}
                    className="text-xs font-semibold text-[#FE6807]"
                  >
                    Xem toàn bộ lịch sử
                  </Link>
                }
              >
                {(p.moderationHistory || []).length === 0 ? (
                  <p className="text-sm text-[#62626C]">Chưa có quyết định kiểm duyệt nào.</p>
                ) : (
                  <ul className="space-y-3">
                    {p.moderationHistory.map((m) => (
                      <li key={m.moderationId} className="rounded-lg bg-[#F7F7F5] p-3 text-sm">
                        <div className="flex flex-wrap justify-between gap-2">
                          <span className="font-semibold">
                            {ACTION_LABELS[m.decision] || m.decision}
                          </span>
                          <span className="text-xs text-[#62626C]">
                            {m.adminName || `Admin #${m.adminId}`} · {formatDateTime(m.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 text-[#62626C]">{m.reason || '—'}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </SectionCard>
            </div>

            <aside className="space-y-6 lg:col-span-5">
              <SectionCard
                icon="photo_library"
                title="Hình ảnh hiện vật"
                badge={<StatusBadge map={AI_STATUS} value={p.aiCheckStatus} />}
              >
                {current ? (
                  <div className="space-y-3">
                    <div className="relative overflow-hidden rounded-xl border border-[#E5E5E9] bg-[#F7F7F5]">
                      <img
                        src={current.imageUrl}
                        alt={`Ảnh sản phẩm ${p.productId}`}
                        className="mx-auto max-h-[320px] object-contain"
                      />
                      {current.isAiGenerated ? (
                        <span className="absolute left-3 top-3 rounded-full bg-[#B91C1C] px-2.5 py-1 text-[11px] font-bold text-white">
                          Nghi ảnh tạo bởi AI
                          {current.aiProbability != null
                            ? ` (${Math.round(Number(current.aiProbability))}%)`
                            : ''}
                        </span>
                      ) : current.needsManualReview ? (
                        <span className="absolute left-3 top-3 rounded-full bg-[#D97706] px-2.5 py-1 text-[11px] font-bold text-white">
                          Cần xem xét thủ công (
                          {current.aiProbability != null
                            ? `${Math.round(Number(current.aiProbability))}%`
                            : '>60%'}{' '}
                          AI)
                        </span>
                      ) : current.aiProbability != null ? (
                        <span className="absolute left-3 top-3 rounded-full bg-[#166534]/90 px-2.5 py-1 text-[11px] font-bold text-white">
                          Ảnh thật ({Math.round(Number(current.aiProbability))}% nghi ngờ AI)
                        </span>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {images.map((img, idx) => (
                        <button
                          key={img.imageId}
                          type="button"
                          aria-label={`Xem ảnh ${idx + 1}`}
                          onClick={() => setActiveImage(idx)}
                          className={cn(
                            'relative h-14 w-14 overflow-hidden rounded-lg border-2',
                            idx === activeImage ? 'border-[#FE6807]' : 'border-transparent',
                            img.isAiGenerated && 'ring-2 ring-[#B91C1C]',
                            !img.isAiGenerated && img.needsManualReview && 'ring-2 ring-[#F59E0B]',
                          )}
                        >
                          <img src={img.imageUrl} alt="" className="h-full w-full object-cover" />
                          {img.needsManualReview && !img.isAiGenerated && (
                            <span className="absolute inset-x-0 bottom-0 bg-[#D97706]/90 text-center text-[9px] font-bold text-white">
                              {img.aiProbability != null
                                ? `${Math.round(Number(img.aiProbability))}%`
                                : '>60%'}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                    {reviewImages.length > 0 && (
                      <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-xs text-[#92400E]">
                        <strong className="font-semibold">
                          Có {reviewImages.length} ảnh nghi ngờ AI trên 60%:
                        </strong>{' '}
                        vui lòng kiểm tra kỹ ảnh viền vàng trước khi phê duyệt hoặc từ chối sản
                        phẩm.
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-[#62626C]">Sản phẩm chưa có ảnh.</p>
                )}
              </SectionCard>

              <SellerProfileCard seller={p.seller} />

              {isPending ? (
                <DecisionPanel
                  title="Quyết định thẩm định sản phẩm"
                  confirmText="Tôi đã đối chiếu hình ảnh, thông tin hiện vật và cấu trúc tài chính đề xuất của người bán."
                  approveLabel="Phê duyệt sản phẩm"
                  supplementLabel="Yêu cầu bổ sung hồ sơ"
                  rejectLabel="Từ chối sản phẩm"
                  approveDisabledReason={
                    aiPassed ? null : 'Ảnh sản phẩm chưa đạt kiểm tra AI nên chưa thể phê duyệt.'
                  }
                  isLoading={moderate.isPending || supplement.isPending}
                  onApprove={(note) =>
                    moderate.mutate({
                      productId: p.productId,
                      decision: 'APPROVE',
                      reason: note || undefined,
                    })
                  }
                  onSupplement={(note) =>
                    supplement.mutate({
                      targetType: 'PRODUCT',
                      targetId: p.productId,
                      content: note,
                    })
                  }
                  onReject={(note) =>
                    moderate.mutate({ productId: p.productId, decision: 'REJECT', reason: note })
                  }
                  footnote={
                    p.proposedAuction?.source === 'AUTO'
                      ? 'Khi phê duyệt, phiên tự động của người bán chuyển sang Chờ duyệt phiên.'
                      : null
                  }
                />
              ) : (
                <SectionCard icon="gavel" title="Kết quả thẩm định">
                  <p className="text-sm text-[#62626C]">
                    Sản phẩm đang ở trạng thái{' '}
                    <StatusBadge map={PRODUCT_STATUS} value={p.approvalStatus} />, không cần ra
                    quyết định.
                  </p>
                  {p.approvalStatus === 'REJECTED' && (
                    <Button
                      variant="outline"
                      className="mt-3 w-full"
                      onClick={() => setDialog('supplement')}
                    >
                      Yêu cầu bổ sung hồ sơ
                    </Button>
                  )}
                </SectionCard>
              )}

              {(p.linkedAuctions || []).length > 0 && (
                <SectionCard icon="link" title="Phiên liên kết">
                  {p.linkedAuctions.map((a) => (
                    <Link
                      key={a.auctionId}
                      to={paths.adminPortal.auctionAuction.getHref(a.auctionId)}
                      className="flex items-center justify-between py-1.5 text-sm"
                    >
                      <span className="font-semibold text-[#FE6807]">#AUC-{a.auctionId}</span>
                      <StatusBadge map={AUCTION_STATUS} value={a.status} />
                    </Link>
                  ))}
                </SectionCard>
              )}
            </aside>
          </div>

          <ReasonDialog
            key={`supplement-${dialog === 'supplement'}`}
            isOpen={dialog === 'supplement'}
            onClose={() => setDialog(null)}
            title="Yêu cầu bổ sung hồ sơ"
            description="Sản phẩm chuyển sang trạng thái Chờ bổ sung; người bán nhận thông báo với nội dung bên dưới."
            confirmText="Gửi yêu cầu"
            variant="warning"
            icon="assignment_late"
            label="Nội dung cần bổ sung"
            isLoading={supplement.isPending}
            onSubmit={({ reason }) =>
              supplement.mutate(
                { targetType: 'PRODUCT', targetId: p.productId, content: reason },
                { onSuccess: () => setDialog(null) },
              )
            }
          />
        </div>
      )}
    </QueryState>
  );
};
