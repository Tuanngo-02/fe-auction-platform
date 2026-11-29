import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { AdminAuctionDetail } from '@/features/admin-auction/components/admin-auction-detail';

const AdminAuctionDetailRoute = () => {
  const { auctionId } = useParams();
  return (
    <>
      <Head title="Chi tiết phiên đấu giá" />
      <AdminAuctionDetail auctionId={auctionId} />
    </>
  );
};

export default AdminAuctionDetailRoute;
