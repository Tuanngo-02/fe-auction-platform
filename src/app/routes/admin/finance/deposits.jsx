import { Head } from '@/components/seo/head';
import { FinanceDepositsView } from '@/features/admin-finance/components/finance-deposits-payments';

const FinanceDepositsRoute = () => (
  <>
    <Head title="Quản lý tiền đặt trước — Finance Admin" />
    <FinanceDepositsView />
  </>
);

export default FinanceDepositsRoute;
