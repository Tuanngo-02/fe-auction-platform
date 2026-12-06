import { Head } from '@/components/seo/head';
import { WalletTransactions } from '@/features/wallet/components/wallet-transactions';

const Route = () => (
  <>
    <Head title="Lịch sử giao dịch ví" />
    <WalletTransactions />
  </>
);

export default Route;
