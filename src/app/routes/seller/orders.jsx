import { Head } from '@/components/seo/head';
import { SellerOrderList } from '@/features/seller-orders/components/seller-order-list';

const SellerOrdersRoute = () => {
  return (
    <>
      <Head title="Đơn hàng bán - Kênh người bán" />
      <SellerOrderList />
    </>
  );
};

export default SellerOrdersRoute;
