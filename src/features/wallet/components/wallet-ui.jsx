import { Link } from 'react-router';

import { Spinner } from '@/components/ui/spinner/spinner';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/format';

import { badgeClass, txTypeMeta } from '../utils/wallet-meta';

export const Card = ({ className, children }) => (
  <section
    className={cn(
      'rounded-xl border border-[#E5E5E9] bg-white shadow-[0_1px_2px_rgba(9,8,14,0.04)]',
      className,
    )}
  >
    {children}
  </section>
);

export const Badge = ({ meta, className }) => {
  if (!meta) return <span className="text-[#62626C]">—</span>;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
        badgeClass(meta.tone),
        className,
      )}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  );
};

export const TxTypeIcon = ({ type }) => {
  const meta = txTypeMeta(type);
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
        meta.tone === 'in' && 'bg-[#F0FDF4] text-[#166534]',
        meta.tone === 'out' && 'bg-[#FFF1E8] text-[#AD4300]',
        meta.tone === 'neutral' && 'bg-[#F4F4F2] text-[#62626C]',
      )}
    >
      <span className="material-symbols-outlined text-[18px]">{meta.icon}</span>
    </span>
  );
};

/** Số tiền có dấu: + xanh khi vào ví, − đỏ khi ra ví; giao dịch chưa thành công hiển thị xám. */
export const SignedAmount = ({ tx, className }) => {
  const value = Number(tx?.signedAmount ?? 0);
  const done = tx?.status === 'SUCCESS';
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return (
    <span
      className={cn(
        'whitespace-nowrap font-bold tabular-nums',
        tx?.status === 'PENDING' && 'text-[#854D0E]',
        !done && tx?.status !== 'PENDING' && 'text-[#62626C]',
        done && value > 0 && 'text-[#166534]',
        done && value < 0 && 'text-[#B91C1C]',
        done && value === 0 && 'text-[#09080E]',
        className,
      )}
    >
      {sign}
      {formatCurrency(Math.abs(value || Number(tx?.amount ?? 0)))}
    </span>
  );
};

export const PageHeader = ({ crumbs = [], title, description, actions }) => (
  <div className="flex flex-col gap-4 border-b border-[#E5E5E9] pb-6 md:flex-row md:items-end md:justify-between">
    <div>
      {crumbs.length > 0 && (
        <nav
          aria-label="Breadcrumb"
          className="mb-2 flex flex-wrap items-center gap-1 text-xs text-[#62626C]"
        >
          {crumbs.map((c, i) => (
            <span key={c.label} className="flex items-center gap-1">
              {i > 0 && <span className="material-symbols-outlined text-sm">chevron_right</span>}
              {c.to ? (
                <Link to={c.to} className="hover:text-[#09080E] hover:underline">
                  {c.label}
                </Link>
              ) : (
                <span className="font-semibold text-[#09080E]">{c.label}</span>
              )}
            </span>
          ))}
        </nav>
      )}
      <h1 className="text-[26px] font-extrabold tracking-tight text-[#09080E] md:text-[32px]">
        {title}
      </h1>
      {description && <p className="mt-1 max-w-2xl text-sm text-[#62626C]">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

const BTN = {
  primary: 'bg-[#FE6807] text-[#09080E] hover:bg-[#E05800] font-bold',
  secondary: 'border border-[#E5E5E9] bg-white text-[#09080E] hover:bg-[#F7F7F5] font-semibold',
  danger: 'border border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2] font-semibold',
  dark: 'bg-[#09080E] text-white hover:bg-[#2f3039] font-semibold',
};

export const ActionLink = ({ to, variant = 'secondary', icon, children, className }) => (
  <Link
    to={to}
    className={cn(
      'inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm transition-colors',
      BTN[variant],
      className,
    )}
  >
    {icon && (
      <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
        {icon}
      </span>
    )}
    {children}
  </Link>
);

export const ActionButton = ({
  variant = 'primary',
  icon,
  children,
  className,
  loading,
  ...props
}) => (
  <button
    type="button"
    {...props}
    disabled={props.disabled || loading}
    className={cn(
      'inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50',
      BTN[variant],
      className,
    )}
  >
    {loading ? (
      <Spinner size="sm" />
    ) : (
      icon && (
        <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
          {icon}
        </span>
      )
    )}
    {children}
  </button>
);

export const LoadingBlock = ({ label = 'Đang tải dữ liệu...' }) => (
  <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E5E5E9] bg-white py-16">
    <Spinner size="lg" />
    <p className="text-sm text-[#62626C]">{label}</p>
  </div>
);

export const ErrorBlock = ({ message = 'Không thể tải dữ liệu. Vui lòng thử lại.', onRetry }) => (
  <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-6 py-12 text-center">
    <span aria-hidden="true" className="material-symbols-outlined text-4xl text-[#B91C1C]">
      error
    </span>
    <p className="text-sm font-semibold text-[#B91C1C]">{message}</p>
    {onRetry && (
      <ActionButton variant="dark" icon="refresh" onClick={onRetry} className="h-9 text-xs">
        Thử lại
      </ActionButton>
    )}
  </div>
);

export const EmptyBlock = ({ icon = 'account_balance_wallet', title, description, children }) => (
  <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F4F4F2] text-[#62626C]">
      <span aria-hidden="true" className="material-symbols-outlined text-3xl">
        {icon}
      </span>
    </div>
    <h2 className="text-base font-bold text-[#09080E]">{title}</h2>
    {description && (
      <p className="max-w-md text-xs leading-relaxed text-[#62626C]">{description}</p>
    )}
    {children}
  </div>
);

export const Pagination = ({ page, size, total, onChange }) => {
  const totalPages = Math.max(1, Math.ceil(total / size));
  const start = total === 0 ? 0 : page * size + 1;
  const end = Math.min((page + 1) * size, total);
  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E5E5E9] px-4 py-3 text-xs text-[#62626C] sm:flex-row">
      <span>
        Hiển thị{' '}
        <strong className="text-[#09080E]">
          {start}–{end}
        </strong>{' '}
        / {total}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Trang trước"
          disabled={page <= 0}
          onClick={() => onChange(page - 1)}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E5E9] bg-white disabled:opacity-40"
        >
          <span className="material-symbols-outlined text-lg">chevron_left</span>
        </button>
        <span className="px-3 font-semibold text-[#09080E]">
          {page + 1} / {totalPages}
        </span>
        <button
          type="button"
          aria-label="Trang sau"
          disabled={page + 1 >= totalPages}
          onClick={() => onChange(page + 1)}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E5E9] bg-white disabled:opacity-40"
        >
          <span className="material-symbols-outlined text-lg">chevron_right</span>
        </button>
      </div>
    </div>
  );
};

/** Thanh tiến trình 3 bước của luồng nạp tiền (WAL-02 → cổng → WAL-03). */
export const TopupStepper = ({ current }) => {
  const steps = ['Nhập số tiền', 'Thanh toán qua cổng', 'Kết quả'];
  return (
    <ol className="flex items-center gap-2 overflow-x-auto rounded-xl border border-[#E5E5E9] bg-white p-3 sm:p-4">
      {steps.map((label, i) => {
        const step = i + 1;
        const done = step < current;
        const active = step === current;
        return (
          <li key={label} className="flex min-w-0 flex-1 items-center gap-2">
            <span
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold',
                done && 'border-[#166534] bg-[#F0FDF4] text-[#166534]',
                active && 'border-[#FE6807] bg-[#FFF1E8] text-[#AD4300]',
                !done && !active && 'border-[#E5E5E9] text-[#62626C]',
              )}
            >
              {done ? <span className="material-symbols-outlined text-base">check</span> : step}
            </span>
            <span
              className={cn(
                'truncate text-xs font-semibold sm:text-sm',
                active ? 'text-[#09080E]' : 'text-[#62626C]',
              )}
            >
              {label}
            </span>
            {step < steps.length && <span className="hidden h-px flex-1 bg-[#E5E5E9] sm:block" />}
          </li>
        );
      })}
    </ol>
  );
};
