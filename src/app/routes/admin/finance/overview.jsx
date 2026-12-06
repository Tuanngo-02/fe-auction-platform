import { Head } from '@/components/seo/head';
import { FinanceOverviewDashboard } from '@/features/admin-finance/components/finance-overview-dashboard';

const FinanceOverviewRoute = () => (
  <>
    <Head title="Tổng quan tài chính — Finance Admin" />
    <FinanceOverviewDashboard />
  </>
);

export default FinanceOverviewRoute;
