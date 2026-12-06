import { useSearchParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { WalletTopupResult } from '@/features/wallet/components/wallet-topup-result';

const Route = () => {
  const [params] = useSearchParams();
  return (
    <>
      <Head title="Kết quả nạp tiền" />
      <WalletTopupResult referenceCode={params.get('ref')} />
    </>
  );
};

export default Route;
