import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { WalletSepayGateway } from '@/features/wallet/components/wallet-sepay-gateway';

const Route = () => {
  const { referenceCode } = useParams();
  return (
    <>
      <Head title="Chuyển khoản nạp tiền" />
      <WalletSepayGateway referenceCode={referenceCode} />
    </>
  );
};

export default Route;
