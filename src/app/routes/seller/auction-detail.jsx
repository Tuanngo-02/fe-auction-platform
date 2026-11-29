import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { SellerAuctionDetail } from '@/features/seller-auctions/components/seller-auction-detail';

const SellerAuctionDetailRoute = () => {
  const { auctionId } = useParams();

  return (
    <>
      <Head title={`Chi tiết phiên đấu giá #AUC-${auctionId}`} />
      <SellerAuctionDetail auctionId={auctionId} />
    </>
  );
};

export default SellerAuctionDetailRoute;
