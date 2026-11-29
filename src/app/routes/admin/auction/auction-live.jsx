import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { AdminAuctionLive } from '@/features/admin-auction/components/admin-auction-live';

const AdminAuctionLiveRoute = () => {
  const { auctionId } = useParams();
  return (
    <>
      <Head title="Giám sát phiên trực tiếp" />
      <AdminAuctionLive auctionId={auctionId} />
    </>
  );
};

export default AdminAuctionLiveRoute;
