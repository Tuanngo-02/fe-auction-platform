import { useId, useState } from 'react';

import { Button } from '@/components/ui/button/button';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/format';

const Icon = ({ name, className }) => (
  <span aria-hidden="true" className={cn('material-symbols-outlined', className)}>
    {name}
  </span>
);

export const SectionCard = ({ icon, title, badge, className, children }) => (
  <section
    className={cn(
      'rounded-2xl border border-[#E5E5E9] bg-white p-5 shadow-[0_1px_2px_rgba(9,8,14,0.04)]',
      className,
    )}
  >
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F1EF] pb-3">
      <h2 className="flex items-center gap-2 text-base font-bold text-[#09080E]">
        {icon && <Icon name={icon} className="text-xl text-[#FE6807]" />}
        <span>{title}</span>
      </h2>
      {badge}
    </div>
    {children}
  </section>
);

export const Pill = ({ tone = 'gray', icon, children }) => {
  const tones = {
    gray: 'border-[#E5E5E9] bg-[#F4F4F2] text-[#62626C]',
    orange: 'border-[#FE6807]/30 bg-[#FFF1E8] text-[#AD4300]',
    green: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
    red: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
    amber: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
    dark: 'border-[#09080E] bg-[#09080E] text-white',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold',
        tones[tone],
      )}
    >
      {icon && <Icon name={icon} className="text-sm" />}
      {children}
    </span>
  );
};

/** Ô thông tin hồ sơ: nhãn chữ in hoa nhỏ + giá trị đậm. */
export const FieldTile = ({ label, icon, valueClassName, children }) => (
  <div className="min-w-0">
    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#62626C]">{label}</p>
    <p
      className={cn('mt-1 flex items-start gap-1 text-sm font-bold text-[#09080E]', valueClassName)}
    >
      {icon && <Icon name={icon} className="mt-px text-base" />}
      <span className="min-w-0 break-words">{children || '—'}</span>
    </p>
  </div>
);

/** Ô tiền trong khối cấu trúc tài chính. */
export const MoneyTile = ({ label, icon, value, valueClassName, highlight, badge, children }) => (
  <div
    className={cn(
      'flex flex-col gap-1 rounded-xl border p-4',
      highlight ? 'border-[#FDE68A] bg-[#FFFBEB]' : 'border-[#E5E5E9] bg-[#FAFAF8]',
    )}
  >
    <div className="flex items-start justify-between gap-2">
      <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#62626C]">
        {icon && <Icon name={icon} className="text-sm" />}
        {label}
      </p>
      {badge}
    </div>
    <p className={cn('text-xl font-extrabold text-[#09080E]', valueClassName)}>
      {value === null || value === undefined ? '—' : formatCurrency(value)}
    </p>
    {children && <div className="text-xs text-[#62626C]">{children}</div>}
  </div>
);

const INLINE_PATTERN = /(\*\*[^*]+\*\*|_[^_]+_|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;

const renderInline = (text, keyPrefix) =>
  text.split(INLINE_PATTERN).map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={key}>{part.slice(2, -2)}</strong>;
    if (/^_[^_]+_$/.test(part)) return <em key={key}>{part.slice(1, -1)}</em>;
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link) {
      return (
        <a
          key={key}
          href={link[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#FE6807] underline"
        >
          {link[1]}
        </a>
      );
    }
    return part;
  });

/** Mô tả của người bán (định dạng **đậm**, _nghiêng_, "- " danh sách, [liên kết](url)). */
export const FormattedText = ({ text, className }) => {
  const blocks = [];
  let list = [];
  const flushList = () => {
    if (list.length) {
      blocks.push(
        <ul key={`ul-${blocks.length}`} className="list-disc space-y-0.5 pl-5">
          {list.map((item, i) => (
            <li key={i}>{renderInline(item, `li-${blocks.length}-${i}`)}</li>
          ))}
        </ul>,
      );
      list = [];
    }
  };
  String(text || '')
    .split('\n')
    .forEach((line, idx) => {
      if (/^\s*-\s+/.test(line)) {
        list.push(line.replace(/^\s*-\s+/, ''));
        return;
      }
      flushList();
      if (line.trim()) blocks.push(<p key={`p-${idx}`}>{renderInline(line, `p-${idx}`)}</p>);
    });
  flushList();
  return <div className={cn('space-y-2', className)}>{blocks}</div>;
};

const initials = (name) =>
  String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

/** Hồ sơ uy tín người bán (dữ liệu tổng hợp từ BE). */
export const SellerProfileCard = ({ seller }) => {
  const s = seller || {};
  const verified = s.sellerVerificationStatus === 'VERIFIED';
  const stats = [
    { label: 'Điểm uy tín', value: s.reputation ?? '—', star: true },
    { label: 'Phiên thành công', value: s.successfulAuctions ?? 0 },
    {
      label: 'Tỷ lệ hoàn tất',
      value:
        s.completionRate === null || s.completionRate === undefined ? '—' : `${s.completionRate}%`,
      green: true,
    },
  ];
  return (
    <SectionCard
      icon="verified_user"
      title="Hồ sơ uy tín Người bán"
      badge={
        verified ? (
          <Pill tone="dark">ĐÃ XÁC MINH</Pill>
        ) : (
          <Pill tone="amber">{s.sellerVerificationStatus || 'CHƯA XÁC MINH'}</Pill>
        )
      }
    >
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#FE6807]/30 bg-[#FFF1E8] text-base font-bold text-[#AD4300]">
          {initials(s.fullName)}
        </span>
        <div className="min-w-0">
          <p className="flex items-center gap-1 truncate font-bold text-[#09080E]">
            {s.fullName || '—'}
            {verified && <Icon name="verified" className="text-base text-[#16A34A]" />}
          </p>
          <p className="text-xs text-[#62626C]">Mã Seller: #SEL-{s.sellerId ?? '—'}</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {stats.map((st) => (
          <div
            key={st.label}
            className="rounded-lg border border-[#E5E5E9] bg-[#FAFAF8] px-2 py-2.5 text-center"
          >
            <p
              className={cn(
                'text-lg font-extrabold',
                st.green ? 'text-[#16A34A]' : 'text-[#09080E]',
              )}
            >
              {st.value}
              {st.star && <span className="text-sm text-[#F59E0B]">★</span>}
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#62626C]">
              {st.label}
            </p>
          </div>
        ))}
      </div>
      <dl className="mt-4 space-y-2 rounded-lg bg-[#FAFAF8] p-3 text-xs">
        <div className="flex justify-between gap-3">
          <dt className="text-[#62626C]">Email liên hệ</dt>
          <dd className="truncate font-semibold text-[#09080E]">{s.email || '—'}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-[#62626C]">Số điện thoại</dt>
          <dd className="font-semibold text-[#09080E]">{s.phone || '—'}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-[#62626C]">Tranh chấp khiếu nại còn tồn</dt>
          <dd
            className={cn('font-semibold', s.openComplaints ? 'text-[#B91C1C]' : 'text-[#16A34A]')}
          >
            {s.openComplaints ?? 0} vụ việc
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-[#62626C]">Sản phẩm / phiên đã đăng</dt>
          <dd className="font-semibold text-[#09080E]">
            {s.productCount ?? 0} / {s.auctionCount ?? 0}
          </dd>
        </div>
      </dl>
    </SectionCard>
  );
};

/**
 * Khối "Quyết định xét duyệt": checkbox xác nhận + ghi chú + 3 nút
 * (phê duyệt / yêu cầu chỉnh sửa / từ chối). Ghi chú bắt buộc khi từ chối hoặc yêu cầu chỉnh sửa.
 */
export const DecisionPanel = ({
  title,
  confirmText,
  approveLabel,
  supplementLabel,
  rejectLabel,
  approveDisabledReason,
  canSupplement = true,
  isLoading,
  onApprove,
  onSupplement,
  onReject,
  footnote,
}) => {
  const checkId = useId();
  const noteId = useId();
  const [checked, setChecked] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const requireNote = (fn) => {
    const clean = note.trim();
    if (clean.length < 5 || clean.length > 500) {
      setError('Ghi chú phản hồi phải từ 5 đến 500 ký tự khi yêu cầu sửa hoặc từ chối.');
      return;
    }
    setError('');
    fn(clean);
  };

  return (
    <section className="rounded-2xl border-2 border-[#FE6807] bg-white p-5 shadow-[0_4px_16px_rgba(254,104,7,0.08)]">
      <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#09080E]">
        <Icon name="gavel" className="text-xl text-[#FE6807]" />
        {title}
      </h2>
      <label
        htmlFor={checkId}
        className="flex cursor-pointer items-start gap-2 text-xs text-[#09080E]"
      >
        <input
          id={checkId}
          type="checkbox"
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[#FE6807]"
        />
        <span>{confirmText}</span>
      </label>
      <div className="mt-4 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={noteId} className="text-xs font-semibold text-[#09080E]">
            Ghi chú phản hồi cho Người bán
          </label>
          <span className="text-[10px] text-[#62626C]">Bắt buộc khi yêu cầu sửa hoặc từ chối</span>
        </div>
        <textarea
          id={noteId}
          rows={3}
          value={note}
          maxLength={500}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Nhập nhận xét phê duyệt hoặc lý do yêu cầu điều chỉnh…"
          className="w-full rounded-lg border border-[#E5E5E9] p-3 text-sm focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
        />
        {error && (
          <p role="alert" className="text-xs font-medium text-[#B91C1C]">
            {error}
          </p>
        )}
      </div>
      {approveDisabledReason && (
        <p className="mt-3 rounded-lg bg-[#FFFBEB] p-2.5 text-xs text-[#854D0E]">
          {approveDisabledReason}
        </p>
      )}
      <div className="mt-4 space-y-2">
        <Button
          className="w-full"
          disabled={!checked || Boolean(approveDisabledReason) || isLoading}
          onClick={() => {
            setError('');
            onApprove(note.trim());
          }}
        >
          <Icon name="check_circle" className="mr-1 text-lg" />
          {approveLabel}
        </Button>
        {canSupplement && (
          <Button
            variant="outline"
            className="w-full"
            disabled={isLoading}
            onClick={() => requireNote(onSupplement)}
          >
            <Icon name="edit_note" className="mr-1 text-lg" />
            {supplementLabel}
          </Button>
        )}
        <Button
          variant="outline"
          className="w-full border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2]"
          disabled={isLoading}
          onClick={() => requireNote(onReject)}
        >
          <Icon name="cancel" className="mr-1 text-lg" />
          {rejectLabel}
        </Button>
      </div>
      {footnote && <p className="mt-3 text-center text-[11px] text-[#62626C]">{footnote}</p>}
    </section>
  );
};
