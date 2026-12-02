import { Head } from '@/components/seo/head';
import { FinanceFeePolicyView } from '@/features/admin-finance/components/finance-revenue-policy';

const FinanceFeePolicyRoute = () => (
  <>
    <Head title="Chính sách phí — Finance Admin" />
    <FinanceFeePolicyView />
  </>
);

export default FinanceFeePolicyRoute;
