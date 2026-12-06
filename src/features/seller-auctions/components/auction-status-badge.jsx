import { cn } from '@/utils/cn';

import { getAuctionStatusMeta, getBidValidityMeta } from './auction-status';

export const AuctionStatusBadge = ({ status, className }) => {
  const meta = getAuctionStatusMeta(status);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-bold',
        meta.className,
        className,
      )}
    >
      {meta.isLive ? (
        <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-[#EF4444]" />
      ) : (
        <span aria-hidden="true" className="material-symbols-outlined text-sm">
          {meta.icon}
        </span>
      )}
      <span>{meta.label}</span>
    </span>
  );
};

export const BidValidityBadge = ({ status, className }) => {
  const meta = getBidValidityMeta(status);

  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        meta.className,
        className,
      )}
    >
      {meta.label}
    </span>
  );
};
