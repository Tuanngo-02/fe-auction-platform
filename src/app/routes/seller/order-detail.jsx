import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { SellerOrderDetail } from '@/features/seller-orders/components/seller-order-detail';

const SellerOrderDetailRoute = () => {
  const { orderId } = useParams();

  return (
    <>
      <Head title={`Chi tiết đơn hàng #ORD-${orderId || ''} - Kênh người bán`} />
      <SellerOrderDetail orderId={orderId} />
    </>
  );
};

export default SellerOrderDetailRoute;
