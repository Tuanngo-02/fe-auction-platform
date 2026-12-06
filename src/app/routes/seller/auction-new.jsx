import { Head } from '@/components/seo/head';
import { AuctionCreateForm } from '@/features/seller-auctions/components/auction-create-form';

const SellerAuctionNewRoute = () => {
  return (
    <>
      <Head title="Tạo phiên đấu giá mới" />
      <AuctionCreateForm />
    </>
  );
};

export default SellerAuctionNewRoute;
