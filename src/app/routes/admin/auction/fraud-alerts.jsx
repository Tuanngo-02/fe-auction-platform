import { Head } from '@/components/seo/head';
import { FraudAlerts } from '@/features/admin-auction/components/fraud-alerts';

const AdminFraudAlertsRoute = () => {
  return (
    <>
      <Head title="Cảnh báo bất thường" />
      <FraudAlerts />
    </>
  );
};

export default AdminFraudAlertsRoute;
