import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { ComplaintDetail } from '@/features/complaints/components/complaint-detail';

const AppComplaintDetailRoute = () => {
  const { complaintId } = useParams();
  return (
    <>
      <Head title={`Khiếu nại #KN-${complaintId}`} />
      <ComplaintDetail complaintId={complaintId} />
    </>
  );
};

export default AppComplaintDetailRoute;
