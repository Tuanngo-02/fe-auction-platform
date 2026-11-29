import { cn } from '@/utils/cn';

import {
  getDeliveryStatusMeta,
  getOrderStatusMeta,
  getPaymentStatusMeta,
} from './order-status';

export const OrderStatusBadge = ({ status, className }) => {
  const meta = getOrderStatusMeta(status);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-bold',
        meta.className,
        className,
      )}
    >
      <span aria-hidden="true" className="material-symbols-outlined text-sm">
        {meta.icon}
      </span>
      <span>{meta.label}</span>
    </span>
  );
};

export const PaymentStatusBadge = ({ status, className }) => {
  const meta = getPaymentStatusMeta(status);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-bold',
        meta.className,
        className,
      )}
    >
      <span aria-hidden="true" className="material-symbols-outlined text-sm">
        {meta.icon}
      </span>
      <span>{meta.label}</span>
    </span>
  );
};

export const DeliveryStatusBadge = ({ status, className }) => {
  const meta = getDeliveryStatusMeta(status);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-bold',
        meta.className,
        className,
      )}
    >
      <span aria-hidden="true" className="material-symbols-outlined text-sm">
        {meta.icon}
      </span>
      <span>{meta.label}</span>
    </span>
  );
};
