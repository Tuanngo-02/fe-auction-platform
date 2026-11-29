import { getStatusMeta } from '@/features/admin-support/utils/support-meta';
import { cn } from '@/utils/cn';

export const ComplaintStatusBadge = ({ status }) => {
  const meta = getStatusMeta(status);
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
