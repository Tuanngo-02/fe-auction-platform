import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { AuctionEditForm } from '@/features/seller-auctions/components/auction-edit-form';

const SellerAuctionEditRoute = () => {
  const { auctionId } = useParams();

  return (
    <>
      <Head title={`Chỉnh sửa phiên đấu giá #AUC-${auctionId}`} />
      <AuctionEditForm auctionId={auctionId} />
    </>
  );
};

export default SellerAuctionEditRoute;
