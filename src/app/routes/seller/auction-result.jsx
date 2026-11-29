import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { SellerAuctionResult } from '@/features/seller-auctions/components/seller-auction-result';

const SellerAuctionResultRoute = () => {
  const { auctionId } = useParams();

  return (
    <>
      <Head title={`Kết quả phiên đấu giá #AUC-${auctionId}`} />
      <SellerAuctionResult auctionId={auctionId} />
    </>
  );
};

export default SellerAuctionResultRoute;
