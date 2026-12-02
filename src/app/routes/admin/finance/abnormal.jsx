import { Head } from '@/components/seo/head';
import { FinanceAbnormalTransactionsView } from '@/features/admin-finance/components/finance-transactions-audit';

const FinanceAbnormalRoute = () => (
  <>
    <Head title="Giao dịch bất thường — Finance Admin" />
    <FinanceAbnormalTransactionsView />
  </>
);

export default FinanceAbnormalRoute;
