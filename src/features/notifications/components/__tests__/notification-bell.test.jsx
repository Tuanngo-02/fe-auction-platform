import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';
import { renderWithProviders } from '@/testing/test-utils';

import { NotificationBell } from '../notification-bell';

vi.mock('@/lib/api-client', () => ({
  api: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

const DROPDOWN_ITEMS = [
  {
    notificationId: 201,
    notificationType: 'OUTBID',
    content: 'Có người vừa trả giá cao hơn bạn ở phiên #AUC-501.',
    isRead: false,
    targetType: 'AUCTION',
    targetId: 501,
    createdAt: new Date().toISOString(),
  },
  {
    notificationId: 202,
    notificationType: 'PAYMENT',
    content: 'Thanh toán đơn hàng #ORD-12 thành công.',
    isRead: true,
    targetType: 'ORDER',
    targetId: 12,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
];

describe('NotificationBell', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useNotifications.setState({ notifications: [] });
  });

  it('hiển thị badge 99+ khi số chưa đọc vượt quá 99 và mở dropdown thông báo', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/me/notifications/unread-count') {
        return Promise.resolve({ data: { unreadCount: 120 } });
      }
      if (url === '/me/notifications') {
        return Promise.resolve({
          data: {
            items: DROPDOWN_ITEMS,
            totalElements: 2,
            page: 0,
            size: 5,
            unreadCount: 120,
          },
        });
      }
      return Promise.resolve({ data: {} });
    });
    api.patch.mockResolvedValue({ data: { updatedCount: 120 } });

    const { user } = renderWithProviders(
      <NotificationBell viewAllHref="/seller/notifications" />,
    );

    const badge = await screen.findByTestId('notification-badge');
    expect(badge).toHaveTextContent('99+');

    await user.click(screen.getByRole('button', { name: 'Thông báo' }));

    expect(
      await screen.findByText('Có người vừa trả giá cao hơn bạn ở phiên #AUC-501.'),
    ).toBeInTheDocument();

    const viewAllLink = screen.getByRole('link', { name: /Xem tất cả/i });
    expect(viewAllLink).toHaveAttribute('href', '/seller/notifications');

    await user.click(screen.getByRole('button', { name: /Đánh dấu tất cả đã đọc/i }));
    await waitFor(() => {
      expect(api.patch).toHaveBeenCalledWith('/me/notifications/read-all');
    });
  });

  it('hiển thị toast với nội dung mới nhất khi unreadCount tăng', async () => {
    let currentUnread = 1;
    api.get.mockImplementation((url) => {
      if (url === '/me/notifications/unread-count') {
        return Promise.resolve({ data: { unreadCount: currentUnread } });
      }
      if (url === '/me/notifications') {
        return Promise.resolve({
          data: {
            items: [
              {
                notificationId: 301,
                notificationType: 'MODERATION',
                content: 'Sản phẩm của bạn đã được phê duyệt.',
                isRead: false,
                targetType: 'PRODUCT',
                targetId: 10,
                createdAt: new Date().toISOString(),
              },
            ],
            totalElements: 2,
            page: 0,
            size: 1,
            unreadCount: currentUnread,
          },
        });
      }
      return Promise.resolve({ data: {} });
    });

    const { queryClient } = renderWithProviders(
      <NotificationBell viewAllHref="/seller/notifications" />,
    );

    expect(await screen.findByTestId('notification-badge')).toHaveTextContent('1');
    expect(useNotifications.getState().notifications).toHaveLength(0);

    currentUnread = 2;
    await queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });

    await waitFor(() => {
      expect(screen.getByTestId('notification-badge')).toHaveTextContent('2');
    });

    await waitFor(() => {
      const toasts = useNotifications.getState().notifications;
      expect(toasts).toHaveLength(1);
      expect(toasts[0].message).toBe('Sản phẩm của bạn đã được phê duyệt.');
    });
  });
});
