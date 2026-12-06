import { Head } from '@/components/seo/head';
import { FinanceAuctionPaymentsView } from '@/features/admin-finance/components/finance-deposits-payments';

const FinancePaymentsRoute = () => (
  <>
    <Head title="Thanh toán đấu giá — Finance Admin" />
    <FinanceAuctionPaymentsView />
  </>
);

export default FinancePaymentsRoute;
