import { useSearchParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { SupportComplaintList } from '@/features/admin-support/components/support-complaint-list';

const AdminSupportComplaintsRoute = () => {
  const [searchParams] = useSearchParams();
  return (
    <>
      <Head title="Tiếp nhận khiếu nại" />
      <SupportComplaintList
        key={searchParams.get('status') || 'PENDING'}
        initialStatus={searchParams.get('status') || 'PENDING'}
      />
    </>
  );
};

export default AdminSupportComplaintsRoute;
