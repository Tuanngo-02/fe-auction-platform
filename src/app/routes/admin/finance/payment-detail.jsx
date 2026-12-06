import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { FinancePaymentDetailView } from '@/features/admin-finance/components/finance-deposits-payments';

const FinancePaymentDetailRoute = () => {
  const { paymentId } = useParams();
  return (
    <>
      <Head title={`Chi tiết thanh toán #PAY-${paymentId} — Finance Admin`} />
      <FinancePaymentDetailView paymentId={paymentId} />
    </>
  );
};

export default FinancePaymentDetailRoute;
