import { Link } from 'react-router';

import { Head } from '@/components/seo/head';
import { Logo } from '@/components/ui/logo/logo';
import { paths } from '@/config/paths';

export const AdminAuthShell = ({ title, subtitle, children }) => (
  <div className="flex min-h-screen bg-[#F7F7F5]">
    <div className="hidden w-[44%] flex-col justify-between bg-[#09080E] p-10 text-white lg:flex">
      <Link to={paths.home.getHref()} className="flex items-center gap-2.5">
        <Logo />
      </Link>
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#ffb595]">Admin Console</p>
        <h2 className="mt-3 text-3xl font-bold leading-tight">
          Cổng quản trị sàn đấu giá trực tuyến
        </h2>
        <p className="mt-3 max-w-md text-sm text-white/65">
          Kiểm duyệt sản phẩm, giám sát phiên đấu giá và tiếp nhận khiếu nại theo đúng phân quyền
          của từng quản trị viên.
        </p>
      </div>
      <p className="text-xs text-white/40">© 2026 AuctionHub · Khu vực dành cho quản trị viên</p>
    </div>
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#E5E5E9] bg-white p-8 shadow-sm">
        <Head title={title} />
        <h1 className="text-2xl font-bold text-[#09080E]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-[#62626C]">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  </div>
);
