import { Head } from '@/components/seo/head';

const SellerOrdersRoute = () => {
  return (
    <div className="space-y-6">
      <Head title="Đơn hàng bán - Kênh người bán" />
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">Đơn hàng bán</h1>
        <p className="mt-1 text-sm text-[#62626C]">
          Theo dõi trạng thái thanh toán và giao hàng cho các phiên đã chốt
        </p>
      </div>

      <section className="rounded-xl border border-[#E5E5E9] bg-white p-10 text-center shadow-2xs">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#FE6807]/30 bg-[#FFF1E8] text-[#FE6807]">
          <span aria-hidden="true" className="material-symbols-outlined text-3xl">
            receipt_long
          </span>
        </div>
        <h2 className="text-lg font-bold text-[#09080E]">Đang phát triển</h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#62626C]">
          Chức năng quản lý đơn hàng bán dành cho người bán đang được phát triển.
        </p>
      </section>
    </div>
  );
};

export default SellerOrdersRoute;
