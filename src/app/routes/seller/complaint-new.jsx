import { useSearchParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { paths } from '@/config/paths';
import { ComplaintForm } from '@/features/complaints/components/complaint-form';

const SELLER_COMPLAINT_LINKS = {
  list: () => paths.sellerPortal.complaints.getHref(),
  create: (params) => paths.sellerPortal.complaintNew.getHref(params),
  detail: (id) => paths.sellerPortal.complaintDetail.getHref(id),
};

const SellerComplaintNewRoute = () => {
  const [searchParams] = useSearchParams();
  return (
    <>
      <Head title="Gửi khiếu nại" />
      <ComplaintForm
        links={SELLER_COMPLAINT_LINKS}
        defaultOrderId={searchParams.get('orderId') || ''}
        defaultAuctionId={searchParams.get('auctionId') || ''}
      />
    </>
  );
};

export default SellerComplaintNewRoute;
