import { useEffect, useId } from 'react';

import { Button } from '@/components/ui/button/button';
import { cn } from '@/utils/cn';

const ICON_WRAPPER_STYLES = {
  danger: 'bg-[#FEF2F2] text-[#B91C1C] border-[#B91C1C]/30',
  warning: 'bg-[#FFFBEB] text-[#854D0E] border-[#854D0E]/30',
  primary: 'bg-[#FFF1E8] text-[#FE6807] border-[#FE6807]/30',
};

export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  children,
  confirmText = 'Xác nhận',
  cancelText = 'Hủy bỏ',
  variant = 'danger',
  icon = 'warning',
  isLoading = false,
  confirmDisabled = false,
}) => {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isLoading) {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09080E]/50 p-4 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isLoading) {
          onClose?.();
        }
      }}
    >
      <div className="flex w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border border-[#E5E5E9] bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E5E9] p-6">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                'flex h-12 w-12 shrink-0 items-center justify-center rounded-full border',
                ICON_WRAPPER_STYLES[variant] || ICON_WRAPPER_STYLES.danger,
              )}
            >
              <span aria-hidden="true" className="material-symbols-outlined text-2xl">
                {icon}
              </span>
            </div>
            <h2 id={titleId} className="text-lg font-bold text-[#09080E]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Đóng hộp thoại"
            disabled={isLoading}
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#62626C] transition-colors hover:bg-[#F4F4F2] hover:text-[#09080E] disabled:opacity-50"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-xl">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-4 p-6">
          {description && <p className="text-sm leading-relaxed text-[#62626C]">{description}</p>}
          {children}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E5E5E9] bg-[#F7F7F5] px-6 py-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
            {cancelText}
          </Button>
          <Button
            type="button"
            variant={variant === 'danger' ? 'destructive' : 'default'}
            onClick={onConfirm}
            isLoading={isLoading}
            disabled={confirmDisabled}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
};
