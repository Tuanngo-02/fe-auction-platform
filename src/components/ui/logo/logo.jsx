import { cn } from '@/utils/cn';

const SIZES = {
  sm: { box: 'h-7 w-7 rounded-md', icon: 'h-4 w-4', text: 'text-sm' },
  md: { box: 'h-9 w-9 rounded-lg', icon: 'h-5 w-5', text: 'text-xl' },
};

/** Logo AuctionHub dùng chung cho toàn trang; chữ trắng nên chỉ đặt trên nền tối. */
export const Logo = ({ size = 'md', className }) => {
  const s = SIZES[size];
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span
        className={cn('flex shrink-0 items-center justify-center bg-[#FE6807] text-white', s.box)}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={s.icon}>
          <path d="M1 21h12v2H1v-2zM5.24 8.07l2.83-2.83 14.14 14.14-2.83 2.83L5.24 8.07zM12.32 1l5.66 5.66-2.83 2.83-5.66-5.66L12.32 1zM3.83 9.48l5.66 5.66-2.83 2.83L1 12.31l2.83-2.83z" />
        </svg>
      </span>
      <span className={cn('font-bold tracking-tight text-white', s.text)}>
        Auction<span className="text-[#FE6807]">Hub</span>
      </span>
    </span>
  );
};
