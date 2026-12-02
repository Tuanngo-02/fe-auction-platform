import { Head } from '@/components/seo/head';
import { FinanceWithdrawalsView } from '@/features/admin-finance/components/finance-withdrawals';

const FinanceWithdrawalsRoute = () => (
  <>
    <Head title="Yêu cầu rút tiền — Finance Admin" />
    <FinanceWithdrawalsView />
  </>
);

export default FinanceWithdrawalsRoute;
