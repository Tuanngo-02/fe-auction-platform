import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { WalletSandboxGateway } from '@/features/wallet/components/wallet-sandbox-gateway';

const Route = () => {
  const { referenceCode } = useParams();
  return (
    <>
      <Head title="Cổng thanh toán Sandbox" />
      <WalletSandboxGateway referenceCode={referenceCode} />
    </>
  );
};

export default Route;
