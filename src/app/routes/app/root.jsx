import { Outlet } from 'react-router';

import { MainLayout } from '@/components/layouts/main-layout';
import { paths } from '@/config/paths';
import { NotificationBell } from '@/features/notifications/components/notification-bell';
import { ProtectedRoute } from '@/lib/auth';

const AppRoot = () => {
  return (
    <ProtectedRoute>
      <MainLayout
        notificationBell={<NotificationBell viewAllHref={paths.app.notifications.getHref()} />}
      >
        <Outlet />
      </MainLayout>
    </ProtectedRoute>
  );
};

export default AppRoot;
