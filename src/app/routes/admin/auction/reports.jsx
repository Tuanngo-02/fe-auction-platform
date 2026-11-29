import { Head } from '@/components/seo/head';
import { ViolationReports } from '@/features/admin-auction/components/violation-reports';

const AdminReportsRoute = () => {
  return (
    <>
      <Head title="Báo cáo vi phạm" />
      <ViolationReports />
    </>
  );
};

export default AdminReportsRoute;
