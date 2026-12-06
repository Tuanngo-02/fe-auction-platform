import { Spinner } from '@/components/ui/spinner/spinner';
import { getMeta } from '@/features/admin-auction/utils/admin-auction-meta';
import { cn } from '@/utils/cn';

export const PageHeader = ({ title, description, actions }) => (
  <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-6 md:flex-row md:items-center">
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">{title}</h1>
      {description && <p className="mt-1 text-sm text-[#62626C]">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>
);

export const StatusBadge = ({ map, value }) => {
  const meta = getMeta(map, value);
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide',
        meta.className,
      )}
    >
      {meta.label}
    </span>
  );
};

export const Card = ({ title, actions, className, children }) => (
  <section className={cn('rounded-2xl border border-[#E5E5E9] bg-white p-5 shadow-xs', className)}>
    {(title || actions) && (
      <div className="mb-4 flex items-center justify-between gap-3">
        {title && <h2 className="text-base font-bold text-[#09080E]">{title}</h2>}
        {actions}
      </div>
    )}
    {children}
  </section>
);

export const Tabs = ({ tabs, value, onChange }) => (
  <div className="flex flex-wrap gap-2" role="tablist">
    {tabs.map((tab) => (
      <button
        key={tab.value}
        type="button"
        role="tab"
        aria-selected={value === tab.value}
        onClick={() => onChange(tab.value)}
        className={cn(
          'rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors',
          value === tab.value
            ? 'border-[#09080E] bg-[#09080E] text-white'
            : 'border-[#E5E5E9] bg-white text-[#62626C] hover:border-[#FE6807] hover:text-[#FE6807]',
        )}
      >
        {tab.label}
      </button>
    ))}
  </div>
);

export const QueryState = ({ query, empty, emptyText = 'Không có dữ liệu.', children }) => {
  if (query.isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }
  if (query.isError) {
    const status = query.error?.response?.status;
    return (
      <div className="rounded-xl border border-[#ffdad6] bg-[#fff8f7] p-6 text-center text-sm text-[#93000a]">
        {status === 404
          ? 'Không tìm thấy dữ liệu.'
          : status === 403
            ? 'Bạn không có quyền truy cập dữ liệu này.'
            : 'Không tải được dữ liệu. Vui lòng thử lại.'}
      </div>
    );
  }
  if (empty) {
    return (
      <div className="rounded-2xl border border-dashed border-[#E5E5E9] bg-white py-14 text-center text-sm text-[#62626C]">
        {emptyText}
      </div>
    );
  }
  return children;
};

export const Pager = ({ page, size, total, onChange }) => {
  const totalPages = Math.max(1, Math.ceil(total / size));
  if (total <= size) return null;
  return (
    <div className="mt-4 flex items-center justify-between text-sm text-[#62626C]">
      <span>
        Trang {page + 1}/{totalPages} · {total} bản ghi
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page === 0}
          onClick={() => onChange(page - 1)}
          className="rounded-lg border border-[#E5E5E9] bg-white px-3 py-1.5 disabled:opacity-40"
        >
          Trước
        </button>
        <button
          type="button"
          disabled={page + 1 >= totalPages}
          onClick={() => onChange(page + 1)}
          className="rounded-lg border border-[#E5E5E9] bg-white px-3 py-1.5 disabled:opacity-40"
        >
          Sau
        </button>
      </div>
    </div>
  );
};

export const InfoRow = ({ label, children }) => (
  <div className="flex justify-between gap-4 border-b border-[#F4F4F2] py-2 text-sm last:border-0">
    <span className="text-[#62626C]">{label}</span>
    <span className="text-right font-medium text-[#09080E]">{children}</span>
  </div>
);

export const TableShell = ({ headers, children }) => (
  <div className="overflow-x-auto rounded-2xl border border-[#E5E5E9] bg-white shadow-xs">
    <table className="w-full min-w-[860px] text-left text-sm">
      <thead>
        <tr>
          {headers.map((h) => (
            <th
              key={h}
              className="bg-[#F7F7F5] px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#62626C]"
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);

export const Td = ({ className, children }) => (
  <td className={cn('border-t border-[#F1F1EF] px-4 py-3 align-middle', className)}>{children}</td>
);

export const Thumb = ({ src, alt }) =>
  src ? (
    <img
      src={src}
      alt={alt || ''}
      className="h-11 w-11 shrink-0 rounded-lg border border-[#E5E5E9] object-cover"
    />
  ) : (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F2] text-[#c9c5ce]">
      <span aria-hidden="true" className="material-symbols-outlined">
        image
      </span>
    </span>
  );
