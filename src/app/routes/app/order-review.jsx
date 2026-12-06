import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { OrderReviewView } from '@/features/reviews/components/order-review-view';

const AppOrderReviewRoute = () => {
  const { orderId } = useParams();
  return (
    <>
      <Head title={`Đánh giá đơn hàng #ORD-${orderId}`} />
      <OrderReviewView orderId={orderId} />
    </>
  );
};

export default AppOrderReviewRoute;
