import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { paths } from '@/config/paths';
import {
  useModerateProduct,
  useModerationProduct,
  useSupplementRequest,
} from '@/features/admin-auction/api/admin-auction';
import {
  Card,
  InfoRow,
  QueryState,
  StatusBadge,
} from '@/features/admin-auction/components/admin-ui';
import { ReasonDialog } from '@/features/admin-auction/components/reason-dialog';
import {
  ACTION_LABELS,
  AI_STATUS,
  AUCTION_STATUS,
  PRODUCT_STATUS,
} from '@/features/admin-auction/utils/admin-auction-meta';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

export const ProductModerationDetail = ({ productId }) => {
  const query = useModerationProduct(productId);
  const moderate = useModerateProduct();
  const supplement = useSupplementRequest();
  const [dialog, setDialog] = useState(null);
  const [activeImage, setActiveImage] = useState(0);

  const p = query.data;
  const isPending = p?.approvalStatus === 'PENDING';
  const aiPassed = p?.aiCheckStatus === 'PASSED';
  const canSupplement = ['PENDING', 'REJECTED'].includes(p?.approvalStatus);
  const images = p?.images || [];
  const current = images[activeImage] || images[0];

  const closeDialog = () => setDialog(null);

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

          <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-6 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold text-[#09080E]">
                  Chi tiết & xét duyệt sản phẩm #PRD-{p.productId}
                </h1>
                <StatusBadge map={PRODUCT_STATUS} value={p.approvalStatus} />
              </div>
              <p className="mt-1 text-sm text-[#62626C]">Gửi lúc {formatDateTime(p.createdAt)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {canSupplement && (
                <Button variant="outline" onClick={() => setDialog('supplement')}>
                  Yêu cầu bổ sung
                </Button>
              )}
              {isPending && (
                <>
                  <Button
                    variant="outline"
                    className="border-[#B91C1C] text-[#B91C1C]"
                    disabled={!aiPassed}
                    onClick={() => setDialog('reject')}
                  >
                    Từ chối
                  </Button>
                  <Button disabled={!aiPassed} onClick={() => setDialog('approve')}>
                    Duyệt sản phẩm
                  </Button>
                </>
              )}
            </div>
          </div>

          {isPending && !aiPassed && (
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-sm text-[#854D0E]">
              Ảnh sản phẩm chưa đạt kiểm tra AI nên chưa thể ra quyết định duyệt/từ chối.
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Card title="Hình ảnh sản phẩm">
                {current ? (
                  <div className="space-y-3">
                    <div className="relative overflow-hidden rounded-xl border border-[#E5E5E9] bg-[#F7F7F5]">
                      <img
                        src={current.imageUrl}
                        alt={`Ảnh sản phẩm ${p.productId}`}
                        className="mx-auto max-h-[380px] object-contain"
                      />
                      {current.isAiGenerated && (
                        <span className="absolute left-3 top-3 rounded-full bg-[#B91C1C] px-2.5 py-1 text-[11px] font-bold text-white">
                          Nghi ảnh tạo bởi AI
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {images.map((img, idx) => (
                        <button
                          key={img.imageId}
                          type="button"
                          onClick={() => setActiveImage(idx)}
                          className={cn(
                            'h-16 w-16 overflow-hidden rounded-lg border-2',
                            idx === activeImage ? 'border-[#FE6807]' : 'border-transparent',
                            img.isAiGenerated && 'ring-2 ring-[#B91C1C]',
                          )}
                        >
                          <img src={img.imageUrl} alt="" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[#62626C]">Sản phẩm chưa có ảnh.</p>
                )}
              </Card>
              <Card title="Thông tin sản phẩm">
                <p className="whitespace-pre-line text-sm leading-6 text-[#09080E]">
                  {p.productInformation}
                </p>
              </Card>
              <Card
                title="Lịch sử kiểm duyệt"
                actions={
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
              </Card>
            </div>

            <aside className="space-y-6">
              <Card title="Kết quả kiểm tra AI">
                <StatusBadge map={AI_STATUS} value={p.aiCheckStatus} />
                <p className="mt-2 text-xs text-[#62626C]">
                  {images.filter((i) => i.isAiGenerated).length} / {images.length} ảnh bị nghi ngờ.
                </p>
              </Card>
              <Card title="Thông tin chung">
                <InfoRow label="Danh mục">{p.categoryName || '—'}</InfoRow>
                <InfoRow label="Tình trạng">{p.condition || '—'}</InfoRow>
                <InfoRow label="Người bán">{p.seller?.fullName || '—'}</InfoRow>
                <InfoRow label="Email">{p.seller?.email || '—'}</InfoRow>
                <InfoRow label="Uy tín">{p.seller?.reputation ?? '—'}</InfoRow>
              </Card>
              <Card title="Phiên liên kết">
                {(p.linkedAuctions || []).length === 0 ? (
                  <p className="text-sm text-[#62626C]">Chưa gắn phiên đấu giá.</p>
                ) : (
                  p.linkedAuctions.map((a) => (
                    <Link
                      key={a.auctionId}
                      to={paths.adminPortal.auctionAuction.getHref(a.auctionId)}
                      className="flex items-center justify-between py-1.5 text-sm"
                    >
                      <span className="font-semibold text-[#FE6807]">#AUC-{a.auctionId}</span>
                      <StatusBadge map={AUCTION_STATUS} value={a.status} />
                    </Link>
                  ))
                )}
              </Card>
            </aside>
          </div>

          <ReasonDialog
            key={`approve-${dialog === 'approve'}`}
            isOpen={dialog === 'approve'}
            onClose={closeDialog}
            title="Duyệt sản phẩm"
            description="Sản phẩm sẽ được phép đưa lên phiên đấu giá. Có thể ghi chú thêm (không bắt buộc)."
            confirmText="Duyệt sản phẩm"
            variant="primary"
            icon="check_circle"
            label="Ghi chú"
            reasonOptional
            isLoading={moderate.isPending}
            onSubmit={({ reason }) =>
              moderate.mutate(
                { productId: p.productId, decision: 'APPROVE', reason },
                { onSuccess: closeDialog },
              )
            }
          />
          <ReasonDialog
            key={`reject-${dialog === 'reject'}`}
            isOpen={dialog === 'reject'}
            onClose={closeDialog}
            title="Từ chối sản phẩm"
            description="Người bán sẽ nhận được thông báo kèm lý do từ chối."
            confirmText="Từ chối"
            label="Lý do từ chối"
            isLoading={moderate.isPending}
            onSubmit={({ reason }) =>
              moderate.mutate(
                { productId: p.productId, decision: 'REJECT', reason },
                { onSuccess: closeDialog },
              )
            }
          />
          <ReasonDialog
            key={`supplement-${dialog === 'supplement'}`}
            isOpen={dialog === 'supplement'}
            onClose={closeDialog}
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
                { onSuccess: closeDialog },
              )
            }
          />
        </div>
      )}
    </QueryState>
  );
};
