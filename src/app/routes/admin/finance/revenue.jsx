import { Head } from '@/components/seo/head';
import { FinanceRevenueView } from '@/features/admin-finance/components/finance-revenue-policy';

const FinanceRevenueRoute = () => (
  <>
    <Head title="Phí và doanh thu — Finance Admin" />
    <FinanceRevenueView />
  </>
);

export default FinanceRevenueRoute;
