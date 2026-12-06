import { cn } from '@/utils/cn';

const STATUS_META = {
  PENDING: { label: 'Chờ xử lý', cls: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]' },
  OPEN: { label: 'Đang mở', cls: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]' },
  APPROVED: { label: 'Đã duyệt', cls: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]' },
  SUCCESS: { label: 'Thành công', cls: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]' },
  PAID: { label: 'Đã thanh toán', cls: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]' },
  COMPLETED: { label: 'Hoàn tất', cls: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]' },
  RESOLVED: { label: 'Đã đối soát', cls: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]' },
  LOCKED: { label: 'Đang khóa cọc', cls: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]' },
  APPLIED: { label: 'Đã cấn trừ', cls: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]' },
  RELEASED: { label: 'Đã giải tỏa', cls: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]' },
  REJECTED: { label: 'Từ chối', cls: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]' },
  FAILED: { label: 'Thất bại', cls: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]' },
  UNPAID: { label: 'Chưa thanh toán', cls: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]' },
};

export const FinanceStatusBadge = ({ status }) => {
  const key = String(status || '').toUpperCase();
  const meta = STATUS_META[key] || {
    label: status || '—',
    cls: 'border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        meta.cls,
      )}
    >
      {meta.label}
    </span>
  );
};

export const FinancePagination = ({ page = 0, totalPages = 0, onPageChange }) => {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between border-t border-[#E5E5E9] px-4 py-3 text-xs text-[#62626C]">
      <span>
        Trang <strong>{page + 1}</strong> / {totalPages}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 0}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-[#E5E5E9] bg-white px-3 py-1.5 font-semibold text-[#09080E] disabled:opacity-40"
        >
          Trước
        </button>
        <button
          type="button"
          disabled={page + 1 >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-[#E5E5E9] bg-white px-3 py-1.5 font-semibold text-[#09080E] disabled:opacity-40"
        >
          Sau
        </button>
      </div>
    </div>
  );
};

export const FinanceSearchInput = ({ value, onChange, placeholder = 'Tìm kiếm...' }) => (
  <div className="relative">
    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-[#7B7B85]">
      search
    </span>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-10 w-full rounded-lg border border-[#E5E5E9] bg-white pl-9 pr-3 text-xs focus:border-[#09080E] focus:outline-none sm:w-64"
    />
  </div>
);
