import { useState } from 'react';

import { ConfirmDialog } from '@/components/ui/dialog/confirm-dialog';
import {
  MAX_CONTENT,
  MIN_CONTENT,
  QUICK_REPLIES,
} from '@/features/admin-support/utils/support-meta';

/**
 * Hộp thoại gửi yêu cầu bổ sung bằng chứng (SUP-05), phản hồi (SUP-06) hoặc ghi kết quả xử lý.
 * `recipients`: [{ userId, label }] — khi rỗng thì không cần chọn người nhận (đóng khiếu nại).
 * Được mount lại mỗi lần mở (key) để reset form.
 */
export const SupportMessageDialog = ({
  isOpen,
  onClose,
  onSubmit,
  title,
  description,
  confirmText,
  label = 'Nội dung',
  recipients = [],
  showQuickReplies = false,
  variant = 'primary',
  icon = 'send',
  isLoading = false,
}) => {
  const [selected, setSelected] = useState(() => recipients.slice(0, 1).map((r) => r.userId));
  const [content, setContent] = useState('');
  const trimmed = content.trim();
  const contentValid = trimmed.length >= MIN_CONTENT && trimmed.length <= MAX_CONTENT;
  const recipientsValid = recipients.length === 0 || selected.length > 0;

  const toggle = (userId) =>
    setSelected((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    );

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
      confirmDisabled={!contentValid || !recipientsValid}
      onConfirm={() => onSubmit({ recipientIds: selected, content: trimmed })}
    >
      <div className="space-y-4 text-left">
        {recipients.length > 0 && (
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-[#09080E]">
              Người nhận <span className="text-[#ba1a1a]">*</span>
            </legend>
            <div className="space-y-2">
              {recipients.map((r) => (
                <label key={r.userId} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selected.includes(r.userId)}
                    onChange={() => toggle(r.userId)}
                    className="accent-[#FE6807]"
                  />
                  {r.label}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {showQuickReplies && (
          <div className="flex flex-wrap gap-2">
            {QUICK_REPLIES.map((reply) => (
              <button
                key={reply}
                type="button"
                onClick={() => setContent(reply)}
                className="rounded-full border border-[#E5E5E9] px-3 py-1 text-left text-xs text-[#62626C] hover:border-[#FE6807]"
              >
                {reply.slice(0, 48)}…
              </button>
            ))}
          </div>
        )}
        <div className="space-y-1.5">
          <label
            htmlFor="support-message-content"
            className="block text-sm font-semibold text-[#09080E]"
          >
            {label} <span className="text-[#ba1a1a]">*</span>
          </label>
          <textarea
            id="support-message-content"
            rows={5}
            maxLength={MAX_CONTENT}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-lg border border-[#E5E5E9] px-3.5 py-2.5 text-sm focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
          />
          <div className="flex justify-between text-xs text-[#62626C]">
            <span>{trimmed.length > 0 && !contentValid ? 'Tối thiểu 10 ký tự' : ''}</span>
            <span>
              {trimmed.length}/{MAX_CONTENT}
            </span>
          </div>
        </div>
      </div>
    </ConfirmDialog>
  );
};
