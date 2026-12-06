import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { AdminAuctionResult } from '@/features/admin-auction/components/admin-auction-result';

const AdminAuctionResultRoute = () => {
  const { auctionId } = useParams();
  return (
    <>
      <Head title="Kết quả phiên và đối chiếu" />
      <AdminAuctionResult auctionId={auctionId} />
    </>
  );
};

export default AdminAuctionResultRoute;
