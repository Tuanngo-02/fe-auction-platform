export const APPROVAL_STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'APPROVED', label: 'Đã duyệt' },
  { value: 'REJECTED', label: 'Bị từ chối' },
  { value: 'WAITING_SUPPLEMENT', label: 'Cần bổ sung' },
  { value: 'AI_CHECKING', label: 'Đang kiểm tra AI' },
];

export const APPROVAL_STATUS_CONFIG = {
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
