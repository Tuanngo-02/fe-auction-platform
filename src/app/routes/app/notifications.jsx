import { Head } from '@/components/seo/head';
import { NotificationCenter } from '@/features/notifications/components/notification-center';

const AppNotificationsRoute = () => {
  return (
    <>
      <Head title="Trung tâm thông báo" />
      <NotificationCenter />
    </>
  );
};

export default AppNotificationsRoute;
