import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { OrderPaymentView } from '@/features/order-payments/components/order-payment-view';

const OrderPayRoute = () => {
  const { orderId } = useParams();
  return (
    <>
      <Head title={`Thanh toán đơn hàng #${orderId}`} />
      <OrderPaymentView orderId={orderId} />
    </>
  );
};

export default OrderPayRoute;
