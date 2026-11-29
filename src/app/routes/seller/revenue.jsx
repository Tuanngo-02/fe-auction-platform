import { Head } from '@/components/seo/head';
import { SellerRevenueDashboard } from '@/features/seller-statistics/components/seller-revenue-dashboard';

const SellerRevenueRoute = () => {
  return (
    <>
      <Head title="Doanh thu - Kênh người bán" />
      <SellerRevenueDashboard />
    </>
  );
};

export default SellerRevenueRoute;
