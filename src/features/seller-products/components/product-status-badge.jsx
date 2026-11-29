import {
  getAiCheckStatusConfig,
  getApprovalStatusConfig,
  getAuctionStatusConfig,
} from '@/features/seller-products/components/product-status';
import { cn } from '@/utils/cn';

export const ApprovalStatusBadge = ({ status, className }) => {
  const config = getApprovalStatusConfig(status);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider',
        config.className,
        className,
      )}
    >
      <span aria-hidden="true" className="material-symbols-outlined text-[13px]">
        {config.icon}
      </span>
      <span>{config.label}</span>
    </span>
  );
};

export const AiCheckBadge = ({ status, className }) => {
  const config = getAiCheckStatusConfig(status);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider',
        config.className,
        className,
      )}
    >
      <span aria-hidden="true" className="material-symbols-outlined text-[13px]">
        {config.icon}
      </span>
      <span>{config.label}</span>
    </span>
  );
};

export const AuctionStatusBadge = ({ status, className }) => {
  const config = getAuctionStatusConfig(status);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider',
        config.className,
        className,
      )}
    >
      <span aria-hidden="true" className="material-symbols-outlined text-[13px]">
        {config.icon}
      </span>
      <span>{config.label}</span>
    </span>
  );
};
