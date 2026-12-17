import { Outlet } from 'react-router';

import { MainLayout } from '@/components/layouts/main-layout';
import { paths } from '@/config/paths';
import { ChatbotWidget } from '@/features/chatbot/components/chatbot-widget';
import { InterestOnboardingDialog } from '@/features/interests/components/interest-onboarding-dialog';
import { NotificationBell } from '@/features/notifications/components/notification-bell';
import { ProtectedRoute } from '@/lib/auth';

const AppRoot = () => {
  return (
    <ProtectedRoute>
      <MainLayout
        notificationBell={<NotificationBell viewAllHref={paths.app.notifications.getHref()} />}
      >
        <Outlet />
        <InterestOnboardingDialog />
        <ChatbotWidget />
      </MainLayout>
    </ProtectedRoute>
  );
};

export default AppRoot;
