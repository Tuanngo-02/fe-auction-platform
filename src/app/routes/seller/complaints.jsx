import { Head } from '@/components/seo/head';
import { paths } from '@/config/paths';
import { ComplaintsList } from '@/features/complaints/components/complaints-list';

const SELLER_COMPLAINT_LINKS = {
  list: () => paths.sellerPortal.complaints.getHref(),
  create: (params) => paths.sellerPortal.complaintNew.getHref(params),
  detail: (id) => paths.sellerPortal.complaintDetail.getHref(id),
};

const SellerComplaintsRoute = () => (
  <>
    <Head title="Hỗ trợ & khiếu nại" />
    <ComplaintsList links={SELLER_COMPLAINT_LINKS} />
  </>
);

export default SellerComplaintsRoute;
