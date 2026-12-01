import { Head } from '@/components/seo/head';
import { WalletOverview } from '@/features/wallet/components/wallet-overview';

const Route = () => {
  return (
    <>
      <Head title="Ví của tôi" />
      <WalletOverview />
    </>
  );
};

export default Route;
