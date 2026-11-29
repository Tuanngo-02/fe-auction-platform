import { useState } from 'react';

import { ConfirmDialog } from '@/components/ui/dialog/confirm-dialog';

const MIN_LENGTH = 5;
const MAX_LENGTH = 500;

/**
 * Hộp thoại nhập lý do (bắt buộc 5–500 ký tự) cho các thao tác kiểm duyệt / can thiệp phiên.
 * `withEndAt` hiển thị thêm ô chọn thời gian kết thúc mới (tiếp tục phiên).
 * Component được mount lại mỗi lần mở (key) để reset form.
 */
export const ReasonDialog = ({
  isOpen,
  onClose,
  onSubmit,
  title,
  description,
  confirmText,
  variant = 'danger',
  icon = 'warning',
  label = 'Lý do',
  placeholder = 'Nhập lý do cụ thể…',
  reasonOptional = false,
  withEndAt = false,
  isLoading = false,
}) => {
  const [reason, setReason] = useState('');
  const [endAt, setEndAt] = useState('');
  // Mốc thời gian lúc mở hộp thoại (dialog được mount lại mỗi lần mở)
  const [openedAt] = useState(() => Date.now());
  const trimmed = reason.trim();
  const reasonValid =
    (reasonOptional && trimmed.length === 0) ||
    (trimmed.length >= MIN_LENGTH && trimmed.length <= MAX_LENGTH);
  const endAtValid = !withEndAt || (endAt && new Date(endAt).getTime() > openedAt);

  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      confirmText={confirmText}
      variant={variant}
      icon={icon}
      isLoading={isLoading}
      confirmDisabled={!reasonValid || !endAtValid}
      onConfirm={() =>
        onSubmit({
          reason: trimmed || undefined,
          newEndAt: withEndAt ? new Date(endAt).toISOString() : undefined,
        })
      }
    >
      <div className="space-y-4 text-left">
        <div className="space-y-1.5">
          <label
            htmlFor="reason-dialog-text"
            className="block text-sm font-semibold text-[#09080E]"
          >
            {label} {!reasonOptional && <span className="text-[#ba1a1a]">*</span>}
          </label>
          <textarea
            id="reason-dialog-text"
            rows={4}
            value={reason}
            maxLength={MAX_LENGTH}
            onChange={(e) => setReason(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-lg border border-[#E5E5E9] px-3.5 py-2.5 text-sm focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
          />
          <div className="flex justify-between text-xs text-[#62626C]">
            <span>{!reasonValid && trimmed.length > 0 ? 'Tối thiểu 5 ký tự' : ''}</span>
            <span>
              {trimmed.length}/{MAX_LENGTH}
            </span>
          </div>
        </div>
        {withEndAt && (
          <div className="space-y-1.5">
            <label
              htmlFor="reason-dialog-endat"
              className="block text-sm font-semibold text-[#09080E]"
            >
              Thời gian kết thúc mới <span className="text-[#ba1a1a]">*</span>
            </label>
            <input
              id="reason-dialog-endat"
              type="datetime-local"
              value={endAt}
              onChange={(e) => setEndAt(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#E5E5E9] px-3.5 text-sm focus:border-[#FE6807] focus:outline-none"
            />
            {endAt && !endAtValid && (
              <p className="text-xs text-[#ba1a1a]">Thời gian kết thúc phải ở tương lai</p>
            )}
          </div>
        )}
      </div>
    </ConfirmDialog>
  );
};
