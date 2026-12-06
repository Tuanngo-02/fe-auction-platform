import { Head } from '@/components/seo/head';
import { FinanceAllTransactionsView } from '@/features/admin-finance/components/finance-transactions-audit';

const FinanceTransactionsRoute = () => (
  <>
    <Head title="Toàn bộ giao dịch — Finance Admin" />
    <FinanceAllTransactionsView />
  </>
);

export default FinanceTransactionsRoute;
