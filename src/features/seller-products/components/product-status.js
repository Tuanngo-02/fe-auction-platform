export const APPROVAL_STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Bản nháp' },
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'APPROVED', label: 'Đã duyệt' },
  { value: 'REJECTED', label: 'Bị từ chối' },
  { value: 'WAITING_SUPPLEMENT', label: 'Cần bổ sung' },
  { value: 'AI_CHECKING', label: 'Đang kiểm tra AI' },
];

export const APPROVAL_STATUS_CONFIG = {
  DRAFT: {
    label: 'Bản nháp',
    icon: 'edit_note',
    className: 'bg-[#F4F4F2] border-[#E5E5E9] text-[#62626C]',
  },
  PENDING: {
    label: 'Chờ duyệt',
    icon: 'hourglass_empty',
    className: 'bg-[#FFFBEB] border-[#854D0E]/40 text-[#854D0E]',
  },
  APPROVED: {
    label: 'Đã duyệt',
    icon: 'verified',
    className: 'bg-[#F0FDF4] border-[#166534]/40 text-[#166534]',
  },
  REJECTED: {
    label: 'Bị từ chối',
    icon: 'cancel',
    className: 'bg-[#FEF2F2] border-[#B91C1C]/40 text-[#B91C1C]',
  },
  WAITING_SUPPLEMENT: {
    label: 'Cần bổ sung',
    icon: 'edit_document',
    className: 'bg-[#FFF7ED] border-[#C2410C]/40 text-[#C2410C]',
  },
  AI_CHECKING: {
    label: 'Đang kiểm tra AI',
    icon: 'smart_toy',
    className: 'bg-[#EFF6FF] border-[#1D4ED8]/30 text-[#1D4ED8]',
  },
};

const AI_PASS_STATUSES = ['PASS', 'PASSED', 'CLEAN', 'VALID', 'OK', 'APPROVED', 'SAFE'];
const AI_FLAGGED_STATUSES = [
  'FLAGGED',
  'SUSPICIOUS',
  'AI_DETECTED',
  'FAIL',
  'FAILED',
  'REJECTED',
  'WARNING',
];
const AI_PENDING_STATUSES = ['PENDING', 'CHECKING', 'PROCESSING', 'IN_PROGRESS', 'AI_CHECKING'];

export const getApprovalStatusConfig = (status) => {
  if (!status) {
    return {
      label: '—',
      icon: 'help',
      className: 'bg-[#F7F7F5] border-[#E5E5E9] text-[#62626C]',
    };
  }
  const normalized = String(status).toUpperCase();
  return (
    APPROVAL_STATUS_CONFIG[normalized] || {
      label: status,
      icon: 'info',
      className: 'bg-[#F7F7F5] border-[#E5E5E9] text-[#62626C]',
    }
  );
};

export const getAiCheckStatusConfig = (status) => {
  if (!status) {
    return {
      label: 'Chưa kiểm tra',
      icon: 'schedule',
      className: 'bg-[#F7F7F5] border-[#E5E5E9] text-[#62626C]',
    };
  }
  const normalized = String(status).toUpperCase();
  if (AI_PASS_STATUSES.includes(normalized)) {
    return {
      label: 'Ảnh đạt chuẩn',
      icon: 'check_circle',
      className: 'bg-[#F0FDF4] border-[#166534]/40 text-[#166534]',
    };
  }
  if (AI_FLAGGED_STATUSES.includes(normalized)) {
    return {
      label: 'Nghi ngờ ảnh AI',
      icon: 'warning',
      className: 'bg-[#FEF2F2] border-[#B91C1C]/40 text-[#B91C1C]',
    };
  }
  if (AI_PENDING_STATUSES.includes(normalized)) {
    return {
      label: 'Đang kiểm tra AI',
      icon: 'smart_toy',
      className: 'bg-[#EFF6FF] border-[#1D4ED8]/30 text-[#1D4ED8]',
    };
  }
  return {
    label: status,
    icon: 'smart_toy',
    className: 'bg-[#F7F7F5] border-[#E5E5E9] text-[#62626C]',
  };
};

export const getAiCheckSummary = ({ aiCheckStatus, imageCount, suspectedCount }) => {
  if (!imageCount) {
    return 'Chưa có hình ảnh để kiểm tra.';
  }

  const normalized = aiCheckStatus ? String(aiCheckStatus).toUpperCase() : '';

  if (!normalized || AI_PENDING_STATUSES.includes(normalized)) {
    if (suspectedCount > 0) {
      return `Đang kiểm tra ${imageCount} hình ảnh tải lên. Hiện đã phát hiện ${suspectedCount}/${imageCount} ảnh bị AI nghi ngờ.`;
    }
    return `Đang chờ AI phân tích ${imageCount} hình ảnh tải lên. Kết quả sẽ cập nhật sau khi kiểm tra hoàn tất.`;
  }

  if (suspectedCount > 0) {
    return `Phát hiện ${suspectedCount}/${imageCount} ảnh bị AI nghi ngờ. Xem đánh dấu màu đỏ trong thư viện ảnh.`;
  }

  if (AI_PASS_STATUSES.includes(normalized)) {
    return `Đã kiểm tra ${imageCount} hình ảnh tải lên. Không phát hiện ảnh bị AI nghi ngờ.`;
  }

  if (AI_FLAGGED_STATUSES.includes(normalized)) {
    return 'Hệ thống AI ghi nhận cảnh báo với hình ảnh tải lên. Vui lòng kiểm tra lại ảnh sản phẩm.';
  }

  return `Trạng thái kiểm tra AI cho ${imageCount} hình ảnh: ${aiCheckStatus}.`;
};

export const getConditionLabel = (conditionCode, conditions = []) => {
  if (!conditionCode) return '—';
  const matched = conditions.find((c) => c.code === conditionCode);
  return matched ? matched.label : conditionCode;
};

export const AUCTION_STATUS_CONFIG = {
  AUTO_AFTER_APPROVAL: {
    label: 'Tự động sau duyệt',
    icon: 'event_upcoming',
    className: 'border-[#FE6807]/30 bg-[#FFF1E8] text-[#AD4300]',
  },
  AUTO_SCHEDULED: {
    label: 'Tự động theo lịch',
    icon: 'event_upcoming',
    className: 'border-[#FE6807]/30 bg-[#FFF1E8] text-[#AD4300]',
  },
  DRAFT: {
    label: 'Nháp',
    icon: 'edit_note',
    className: 'border-[#E5E5E9] bg-[#F4F4F2] text-[#62626C]',
  },
  PENDING_REVIEW: {
    label: 'Chờ duyệt',
    icon: 'hourglass_empty',
    className: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
  },
  SCHEDULED: {
    label: 'Sắp diễn ra',
    icon: 'event',
    className: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
  },
  ACTIVE: {
    label: 'Đang diễn ra',
    icon: 'gavel',
    className: 'border-[#FE6807]/30 bg-[#FFF1E8] text-[#AD4300]',
  },
  PAUSED: {
    label: 'Tạm dừng',
    icon: 'pause_circle',
    className: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9]',
  },
  FINISHED: {
    label: 'Đã kết thúc',
    icon: 'flag',
    className: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
  },
  CANCELLED: {
    label: 'Đã hủy',
    icon: 'cancel',
    className: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
  },
  REJECTED: {
    label: 'Bị từ chối',
    icon: 'block',
    className: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
  },
};

export const getAuctionStatusConfig = (status) => {
  const key = String(status || '').toUpperCase();
  return (
    AUCTION_STATUS_CONFIG[key] || {
      label: status || '—',
      icon: 'help',
      className: 'border-[#E5E5E9] bg-[#F4F4F2] text-[#62626C]',
    }
  );
};
