import { Outlet } from 'react-router';

import { MainLayout } from '@/components/layouts/main-layout';
import { paths } from '@/config/paths';
import { NotificationBell } from '@/features/notifications/components/notification-bell';

const PublicRoot = () => {
  return (
    <MainLayout
      notificationBell={<NotificationBell viewAllHref={paths.app.notifications.getHref()} />}
    >
      <Outlet />
    </MainLayout>
  );
};

export default PublicRoot;
