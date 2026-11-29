import { useLocation } from 'react-router';

import { Head } from '@/components/seo/head';

const TITLES = [
  ['/admin/auction/products', 'Kiểm duyệt sản phẩm'],
  ['/admin/auction/auctions', 'Danh sách phiên đấu giá'],
  ['/admin/auction/fraud-alerts', 'Cảnh báo bất thường'],
  ['/admin/auction/reports', 'Báo cáo vi phạm'],
  ['/admin/auction/statistics', 'Thống kê'],
  ['/admin/auction/moderation-history', 'Lịch sử kiểm duyệt'],
  ['/admin/support/complaints', 'Tiếp nhận khiếu nại'],
];

const AdminComingSoonRoute = () => {
  const { pathname } = useLocation();
  const title = TITLES.find(([prefix]) => pathname.startsWith(prefix))?.[1] || 'Quản trị';
  return (
    <div className="rounded-2xl border border-dashed border-[#E5E5E9] bg-white p-12 text-center">
      <Head title={title} />
      <h1 className="text-2xl font-bold text-[#09080E]">{title}</h1>
      <p className="mt-2 text-sm text-[#62626C]">Chức năng đang được phát triển.</p>
    </div>
  );
};

export default AdminComingSoonRoute;
