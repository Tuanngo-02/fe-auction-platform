import { Outlet } from 'react-router';

import { MainLayout } from '@/components/layouts/main-layout';
import { paths } from '@/config/paths';
import { InterestOnboardingDialog } from '@/features/interests/components/interest-onboarding-dialog';
import { NotificationBell } from '@/features/notifications/components/notification-bell';

const PublicRoot = () => {
  return (
    <MainLayout
      notificationBell={<NotificationBell viewAllHref={paths.app.notifications.getHref()} />}
    >
      <Outlet />
      <InterestOnboardingDialog />
    </MainLayout>
  );
};

export default PublicRoot;
