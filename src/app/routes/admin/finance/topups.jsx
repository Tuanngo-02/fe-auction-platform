import { Head } from '@/components/seo/head';
import { FinanceTopupsView } from '@/features/admin-finance/components/finance-transactions-audit';

const FinanceTopupsRoute = () => (
  <>
    <Head title="Giao dịch nạp tiền — Finance Admin" />
    <FinanceTopupsView />
  </>
);

export default FinanceTopupsRoute;
