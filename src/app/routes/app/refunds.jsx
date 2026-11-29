import { Head } from '@/components/seo/head';
import { RefundsList } from '@/features/refunds/components/refunds-list';

const AppRefundsRoute = () => (
  <>
    <Head title="Theo dõi hoàn tiền" />
    <RefundsList />
  </>
);

export default AppRefundsRoute;
