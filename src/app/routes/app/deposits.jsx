import { Head } from '@/components/seo/head';
import { MyDeposits } from '@/features/wallet/components/my-deposits';

const Route = () => (
  <>
    <Head title="Các khoản tiền cọc của tôi" />
    <MyDeposits />
  </>
);

export default Route;
