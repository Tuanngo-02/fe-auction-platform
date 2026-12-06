import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { FinanceDepositDetailView } from '@/features/admin-finance/components/finance-deposits-payments';

const FinanceDepositDetailRoute = () => {
  const { depositId } = useParams();
  return (
    <>
      <Head title={`Chi tiết khoản cọc #DEP-${depositId} — Finance Admin`} />
      <FinanceDepositDetailView depositId={depositId} />
    </>
  );
};

export default FinanceDepositDetailRoute;
