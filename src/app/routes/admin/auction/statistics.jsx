import { Head } from '@/components/seo/head';
import { AuctionStatistics } from '@/features/admin-auction/components/auction-statistics';

const AdminStatisticsRoute = () => {
  return (
    <>
      <Head title="Thống kê hoạt động đấu giá" />
      <AuctionStatistics />
    </>
  );
};

export default AdminStatisticsRoute;
