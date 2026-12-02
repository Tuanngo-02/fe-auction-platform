import { Head } from '@/components/seo/head';
import { FinanceRefundsView } from '@/features/admin-finance/components/finance-transactions-audit';

const FinanceRefundsRoute = () => (
  <>
    <Head title="Yêu cầu hoàn tiền — Finance Admin" />
    <FinanceRefundsView />
  </>
);

export default FinanceRefundsRoute;
