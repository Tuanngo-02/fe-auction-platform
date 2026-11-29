import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { paths } from '@/config/paths';
import { ComplaintDetail } from '@/features/complaints/components/complaint-detail';

const SELLER_COMPLAINT_LINKS = {
  list: () => paths.sellerPortal.complaints.getHref(),
  create: (params) => paths.sellerPortal.complaintNew.getHref(params),
  detail: (id) => paths.sellerPortal.complaintDetail.getHref(id),
};

const SellerComplaintDetailRoute = () => {
  const { complaintId } = useParams();
  return (
    <>
      <Head title={`Khiếu nại #KN-${complaintId}`} />
      <ComplaintDetail
        complaintId={complaintId}
        links={SELLER_COMPLAINT_LINKS}
        showReviewLink={false}
      />
    </>
  );
};

export default SellerComplaintDetailRoute;
