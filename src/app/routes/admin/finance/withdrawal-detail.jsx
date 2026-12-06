import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { FinanceWithdrawalDetailView } from '@/features/admin-finance/components/finance-withdrawals';

const FinanceWithdrawalDetailRoute = () => {
  const { withdrawalId } = useParams();
  return (
    <>
      <Head title={`Chi tiết rút tiền #WD-${withdrawalId} — Finance Admin`} />
      <FinanceWithdrawalDetailView withdrawalId={withdrawalId} />
    </>
  );
};

export default FinanceWithdrawalDetailRoute;
