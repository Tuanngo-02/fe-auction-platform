import { Head } from '@/components/seo/head';
import { NotificationCenter } from '@/features/notifications/components/notification-center';

const SellerNotificationsRoute = () => {
  return (
    <>
      <Head title="Trung tâm thông báo - Kênh người bán" />
      <NotificationCenter />
    </>
  );
};

export default SellerNotificationsRoute;
