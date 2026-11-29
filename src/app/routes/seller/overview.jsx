import { Link } from 'react-router';

import { Head } from '@/components/seo/head';
import { paths } from '@/config/paths';

const SellerOverviewRoute = () => {
  return (
    <div className="space-y-6">
      <Head title="Tổng quan - Kênh người bán" />
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">Tổng quan</h1>
        <p className="mt-1 text-sm text-[#62626C]">
          Theo dõi hoạt động bán hàng, sản phẩm và phiên đấu giá của bạn
        </p>
      </div>

      <section className="rounded-xl border border-[#E5E5E9] bg-white p-10 text-center shadow-2xs">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#FE6807]/30 bg-[#FFF1E8] text-[#FE6807]">
          <span aria-hidden="true" className="material-symbols-outlined text-3xl">
            dashboard
          </span>
        </div>
        <h2 className="text-lg font-bold text-[#09080E]">Đang phát triển</h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#62626C]">
          Bảng tổng quan thống kê dành cho người bán sẽ được hoàn thiện ở giai đoạn tiếp theo. Bạn
          có thể quản lý danh sách sản phẩm ngay bây giờ.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={paths.sellerPortal.products.getHref()}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#FE6807] px-5 text-sm font-bold text-[#09080E] transition-colors hover:bg-[#e05600]"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-lg">
              inventory_2
            </span>
            <span>Sản phẩm của tôi</span>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default SellerOverviewRoute;
