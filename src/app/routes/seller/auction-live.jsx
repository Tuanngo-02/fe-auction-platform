import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { SellerAuctionLive } from '@/features/seller-auctions/components/seller-auction-live';

const SellerAuctionLiveRoute = () => {
  const { auctionId } = useParams();

  return (
    <>
      <Head title={`Theo dõi trực tiếp #AUC-${auctionId}`} />
      <SellerAuctionLive auctionId={auctionId} />
    </>
  );
};

export default SellerAuctionLiveRoute;
