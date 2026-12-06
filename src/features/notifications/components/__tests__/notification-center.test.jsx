import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';
import { renderWithProviders } from '@/testing/test-utils';

import { NotificationCenter } from '../notification-center';

vi.mock('@/lib/api-client', () => ({
  api: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

const MOCK_ITEMS = [
  {
    notificationId: 101,
    notificationType: 'OUTBID',
    content: 'Bạn vừa bị vượt giá tại phiên #AUC-9021.',
    isRead: false,
    targetType: 'AUCTION',
    targetId: 9021,
    createdAt: new Date().toISOString(),
  },
  {
    notificationId: 102,
    notificationType: 'AUCTION_WON',
    content: 'Chúc mừng bạn đã thắng phiên #AUC-8992.',
    isRead: true,
    targetType: 'AUCTION',
    targetId: 8992,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

describe('NotificationCenter', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useNotifications.setState({ notifications: [] });
  });

  it('hiển thị danh sách thông báo và lọc theo tab chưa đọc, loại thông báo', async () => {
    api.get.mockResolvedValue({
      statusCode: 200,
      message: 'OK',
      data: {
        items: MOCK_ITEMS,
        totalElements: 2,
        page: 0,
        size: 10,
        unreadCount: 1,
      },
    });

    const { user } = renderWithProviders(<NotificationCenter />);

    expect(await screen.findByText('Bạn vừa bị vượt giá tại phiên #AUC-9021.')).toBeInTheDocument();
    expect(screen.getByText('Chúc mừng bạn đã thắng phiên #AUC-8992.')).toBeInTheDocument();
    expect(screen.getByText('1 tin chưa đọc')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Chưa đọc/i }));
    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/me/notifications', {
        params: { page: 0, size: 10, isRead: false },
      });
    });

    await user.click(screen.getByRole('button', { name: 'Bị vượt giá' }));
    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/me/notifications', {
        params: { page: 0, size: 10, isRead: false, type: 'OUTBID' },
      });
    });
  });

  it('đánh dấu đã đọc khi click thông báo chưa đọc và đánh dấu tất cả đã đọc', async () => {
    api.get.mockResolvedValue({
      statusCode: 200,
      message: 'OK',
      data: {
        items: MOCK_ITEMS,
        totalElements: 2,
        page: 0,
        size: 10,
        unreadCount: 1,
      },
    });
    api.patch.mockResolvedValue({
      statusCode: 200,
      message: 'OK',
      data: { updatedCount: 1 },
    });

    const { user } = renderWithProviders(<NotificationCenter />);

    const unreadCard = await screen.findByRole('button', {
      name: /Bạn vừa bị vượt giá tại phiên #AUC-9021/i,
    });
    await user.click(unreadCard);

    await waitFor(() => {
      expect(api.patch).toHaveBeenCalledWith('/me/notifications/101/read');
    });

    const readCard = screen.getByRole('button', {
      name: /Chúc mừng bạn đã thắng phiên #AUC-8992/i,
    });
    await user.click(readCard);
    expect(api.patch).not.toHaveBeenCalledWith('/me/notifications/102/read');

    await user.click(screen.getByRole('button', { name: /Đánh dấu tất cả đã đọc/i }));

    await waitFor(() => {
      expect(api.patch).toHaveBeenCalledWith('/me/notifications/read-all');
    });
    await waitFor(() => {
      expect(useNotifications.getState().notifications).toHaveLength(1);
    });
  });

  it('hiển thị trạng thái rỗng khi không có thông báo', async () => {
    api.get.mockResolvedValue({
      statusCode: 200,
      message: 'OK',
      data: {
        items: [],
        totalElements: 0,
        page: 0,
        size: 10,
        unreadCount: 0,
      },
    });

    renderWithProviders(<NotificationCenter />);

    expect(await screen.findByText('Bạn chưa có thông báo nào')).toBeInTheDocument();
  });
});
