import { Head } from '@/components/seo/head';
import { AdminAuctionList } from '@/features/admin-auction/components/admin-auction-list';

const AdminAuctionsRoute = () => {
  return (
    <>
      <Head title="Danh sách phiên đấu giá" />
      <AdminAuctionList />
    </>
  );
};

export default AdminAuctionsRoute;
