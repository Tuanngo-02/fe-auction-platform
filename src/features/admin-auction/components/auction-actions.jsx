import { useState } from 'react';

import { Button } from '@/components/ui/button/button';
import {
  useCancelAuction,
  useModerateAuction,
  usePauseAuction,
  useResumeAuction,
  useSupplementRequest,
} from '@/features/admin-auction/api/admin-auction';
import { ReasonDialog } from '@/features/admin-auction/components/reason-dialog';
import {
  canCancel,
  canPause,
  canResume,
  canReview,
} from '@/features/admin-auction/utils/admin-auction-meta';

/** Nhóm nút can thiệp phiên: xét duyệt (AUC-04), tạm dừng (AUC-08), hủy (AUC-09), tiếp tục (AUC-10), bổ sung (AUC-14). */
export const AuctionActions = ({ auction, compact = false }) => {
  const [dialog, setDialog] = useState(null);
  const moderate = useModerateAuction();
  const pause = usePauseAuction();
  const cancel = useCancelAuction();
  const resume = useResumeAuction();
  const supplement = useSupplementRequest();
  const status = auction?.status;
  const auctionId = auction?.auctionId;
  const productApproved = auction?.product?.approvalStatus === 'APPROVED';
  const close = () => setDialog(null);
  const done = { onSuccess: close };

  const hasAny = canReview(status) || canPause(status) || canResume(status) || canCancel(status);
  if (!hasAny) {
    return compact ? null : (
      <p className="text-sm text-[#62626C]">Không có thao tác khả dụng ở trạng thái hiện tại.</p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {canReview(status) && (
        <>
          <Button disabled={!productApproved} onClick={() => setDialog('approve')}>
            Duyệt phiên
          </Button>
          <Button
            variant="outline"
            className="border-[#B91C1C] text-[#B91C1C]"
            onClick={() => setDialog('reject')}
          >
            Từ chối
          </Button>
          <Button variant="outline" onClick={() => setDialog('supplement')}>
            Yêu cầu bổ sung
          </Button>
        </>
      )}
      {canPause(status) && (
        <Button variant="outline" onClick={() => setDialog('pause')}>
          Tạm dừng phiên
        </Button>
      )}
      {canResume(status) && <Button onClick={() => setDialog('resume')}>Tiếp tục phiên</Button>}
      {canCancel(status) && (
        <Button
          variant="outline"
          className="border-[#B91C1C] text-[#B91C1C]"
          onClick={() => setDialog('cancel')}
        >
          Hủy phiên
        </Button>
      )}

      <ReasonDialog
        key={`approve-${dialog === 'approve'}`}
        isOpen={dialog === 'approve'}
        onClose={close}
        title={`Duyệt phiên #AUC-${auctionId}`}
        description="Phiên sẽ chuyển sang Sắp diễn ra (hoặc Đang diễn ra nếu đã tới giờ bắt đầu)."
        confirmText="Duyệt phiên"
        variant="primary"
        icon="check_circle"
        label="Ghi chú"
        reasonOptional
        isLoading={moderate.isPending}
        onSubmit={({ reason }) => moderate.mutate({ auctionId, decision: 'APPROVE', reason }, done)}
      />
      <ReasonDialog
        key={`reject-${dialog === 'reject'}`}
        isOpen={dialog === 'reject'}
        onClose={close}
        title={`Từ chối phiên #AUC-${auctionId}`}
        description="Người bán nhận thông báo kèm lý do và có thể chỉnh sửa để gửi lại."
        confirmText="Từ chối"
        label="Lý do từ chối"
        isLoading={moderate.isPending}
        onSubmit={({ reason }) => moderate.mutate({ auctionId, decision: 'REJECT', reason }, done)}
      />
      <ReasonDialog
        key={`supplement-${dialog === 'supplement'}`}
        isOpen={dialog === 'supplement'}
        onClose={close}
        title="Yêu cầu bổ sung hồ sơ phiên"
        description="Phiên trở về trạng thái Nháp để người bán bổ sung rồi gửi duyệt lại."
        confirmText="Gửi yêu cầu"
        variant="warning"
        icon="assignment_late"
        label="Nội dung cần bổ sung"
        isLoading={supplement.isPending}
        onSubmit={({ reason }) =>
          supplement.mutate({ targetType: 'AUCTION', targetId: auctionId, content: reason }, done)
        }
      />
      <ReasonDialog
        key={`pause-${dialog === 'pause'}`}
        isOpen={dialog === 'pause'}
        onClose={close}
        title={`Tạm dừng khẩn cấp phiên #AUC-${auctionId}`}
        description="Người tham gia sẽ không thể đặt giá cho tới khi phiên được tiếp tục. Lịch sử đặt giá được giữ nguyên."
        confirmText="Tạm dừng phiên"
        variant="warning"
        icon="pause_circle"
        label="Lý do tạm dừng"
        isLoading={pause.isPending}
        onSubmit={({ reason }) => pause.mutate({ auctionId, reason }, done)}
      />
      <ReasonDialog
        key={`resume-${dialog === 'resume'}`}
        isOpen={dialog === 'resume'}
        onClose={close}
        title={`Tiếp tục phiên #AUC-${auctionId}`}
        description="Phiên trở lại trạng thái Đang diễn ra với thời gian kết thúc mới."
        confirmText="Tiếp tục phiên"
        variant="primary"
        icon="play_circle"
        label="Lý do tiếp tục"
        withEndAt
        isLoading={resume.isPending}
        onSubmit={({ reason, newEndAt }) => resume.mutate({ auctionId, reason, newEndAt }, done)}
      />
      <ReasonDialog
        key={`cancel-${dialog === 'cancel'}`}
        isOpen={dialog === 'cancel'}
        onClose={close}
        title={`Hủy phiên #AUC-${auctionId}`}
        description="Thao tác không thể hoàn tác. Lịch sử đặt giá được giữ lại; hoàn cọc do bộ phận Tài chính xử lý."
        confirmText="Hủy phiên"
        icon="cancel"
        label="Lý do hủy phiên"
        isLoading={cancel.isPending}
        onSubmit={({ reason }) => cancel.mutate({ auctionId, reason }, done)}
      />
    </div>
  );
};
