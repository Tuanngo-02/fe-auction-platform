import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { OrderPaymentResultView } from '@/features/order-payments/components/order-payment-result-view';

const OrderPaymentResultRoute = () => {
  const { orderId } = useParams();
  return (
    <>
      <Head title={`Kết quả thanh toán #${orderId}`} />
      <OrderPaymentResultView orderId={orderId} />
    </>
  );
};

export default OrderPaymentResultRoute;
