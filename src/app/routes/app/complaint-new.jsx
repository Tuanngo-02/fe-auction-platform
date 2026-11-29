import { useSearchParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { ComplaintForm } from '@/features/complaints/components/complaint-form';

const AppComplaintNewRoute = () => {
  const [searchParams] = useSearchParams();
  return (
    <>
      <Head title="Gửi khiếu nại" />
      <ComplaintForm
        defaultOrderId={searchParams.get('orderId') || ''}
        defaultAuctionId={searchParams.get('auctionId') || ''}
      />
    </>
  );
};

export default AppComplaintNewRoute;
