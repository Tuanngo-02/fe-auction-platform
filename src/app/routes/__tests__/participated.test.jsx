import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import ParticipatedAuctionsRoute from '@/app/routes/app/bidding/participated';
import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn(), post: vi.fn() },
  getErrorMessage: (e) => e?.message,
}));

describe('Trang Các phiên đã tham gia', () => {
  it('hiện nhãn tiếng Việt thay cho mã trạng thái', async () => {
    api.get.mockResolvedValue({
      data: {
        items: [
          {
            auctionId: 1,
            productTitle: 'Đồng hồ 1',
            endAt: '2026-12-24T15:17:00Z',
            auctionStatus: 'ACTIVE',
            depositStatus: 'LOCKED',
            eligibilityStatus: 'ELIGIBLE',
          },
        ],
        total: 1,
      },
    });
    renderWithProviders(<ParticipatedAuctionsRoute />);

    const row = (await screen.findByText('Đồng hồ 1')).closest('tr');
    expect(within(row).getByText('Đang diễn ra')).toBeInTheDocument();
    expect(within(row).getByText('Đã đặt cọc')).toBeInTheDocument();
    expect(within(row).getByText('Đủ điều kiện')).toBeInTheDocument();
    expect(screen.queryByText('LOCKED')).not.toBeInTheDocument();
    // Đã cọc: không có nút hủy, chỉ có link khiếu nại gắn sẵn mã phiên.
    expect(within(row).queryByRole('button', { name: 'Hủy đăng ký' })).not.toBeInTheDocument();
    expect(within(row).getByRole('link', { name: 'Gửi khiếu nại' })).toHaveAttribute(
      'href',
      '/app/complaints/new?auctionId=1',
    );
  });
});
