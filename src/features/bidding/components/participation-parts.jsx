import { cn } from '@/utils/cn';

export const StatusBadge = ({ meta }) => (
  <span
    className={cn(
      'inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold',
      meta.className,
    )}
  >
    {meta.label}
  </span>
);

/** Ảnh sản phẩm nhỏ; tên sản phẩm luôn nằm cạnh nên ảnh để alt rỗng. */
export const ParticipationThumbnail = ({ src, className }) => (
  <div className={cn('shrink-0 overflow-hidden rounded-lg bg-slate-100', className)}>
    {src ? (
      <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
    ) : (
      <div className="flex h-full w-full items-center justify-center text-slate-400">
        <span aria-hidden="true" className="material-symbols-outlined">
          image
        </span>
      </div>
    )}
  </div>
);
