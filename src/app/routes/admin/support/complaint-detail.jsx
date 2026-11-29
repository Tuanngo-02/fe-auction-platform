import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { SupportComplaintDetail } from '@/features/admin-support/components/support-complaint-detail';

const AdminSupportComplaintDetailRoute = () => {
  const { complaintId } = useParams();
  return (
    <>
      <Head title={`Khiếu nại #KN-${complaintId}`} />
      <SupportComplaintDetail complaintId={complaintId} />
    </>
  );
};

export default AdminSupportComplaintDetailRoute;
