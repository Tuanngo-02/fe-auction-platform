import { Head } from '@/components/seo/head';
import { SellerAuctionList } from '@/features/seller-auctions/components/seller-auction-list';

const SellerAuctionsRoute = () => {
  return (
    <>
      <Head title="Phiên đấu giá - Kênh người bán" />
      <SellerAuctionList />
    </>
  );
};

export default SellerAuctionsRoute;
