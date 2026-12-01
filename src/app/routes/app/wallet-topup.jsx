import { Head } from '@/components/seo/head';
import { WalletTopup } from '@/features/wallet/components/wallet-topup';

const Route = () => {
  return (
    <>
      <Head title="Nạp tiền vào ví" />
      <WalletTopup />
    </>
  );
};

export default Route;
