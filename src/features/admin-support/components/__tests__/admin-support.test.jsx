import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { SupportComplaintList } from '../support-complaint-list';
import { SupportMessageDialog } from '../support-message-dialog';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}));

describe('SupportComplaintList', () => {
  beforeEach(() => vi.clearAllMocks());

  it('hiển thị khiếu nại chờ tiếp nhận và cho phép tiếp nhận', async () => {
    api.get.mockResolvedValue({
      statusCode: 200,
      data: {
        items: [
          {
            complaintId: 6001,
            requesterName: 'Trần Thị Bidder',
            contentPreview: 'Bị trừ tiền cọc hai lần',
            status: 'PENDING',
            createdAt: '2026-11-28T09:10:00Z',
          },
        ],
        totalElements: 1,
      },
    });
    api.patch.mockResolvedValue({ statusCode: 200, data: { complaintId: 6001 } });
    const user = userEvent.setup();
    renderWithProviders(<SupportComplaintList />);

    expect(await screen.findByText('Bị trừ tiền cọc hai lần')).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith(
      '/admin/support/complaints',
      expect.objectContaining({ params: expect.objectContaining({ status: 'PENDING' }) }),
    );
    await user.click(screen.getByRole('button', { name: 'Tiếp nhận' }));
    await waitFor(() =>
      expect(api.patch).toHaveBeenCalledWith('/admin/support/complaints/6001/assign', {}),
    );
  });
});

describe('SupportMessageDialog', () => {
  it('chỉ cho gửi khi đủ nội dung và có người nhận', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(
      <SupportMessageDialog
        isOpen
        onClose={() => {}}
        onSubmit={onSubmit}
        title="Gửi phản hồi xử lý"
        confirmText="Gửi phản hồi"
        recipients={[{ userId: 4, label: 'Trần Thị Bidder' }]}
      />,
    );
    const confirm = screen.getByRole('button', { name: 'Gửi phản hồi' });
    expect(confirm).toBeDisabled();
    await user.type(screen.getByLabelText(/Nội dung/), 'Đang xác minh với người bán');
    expect(confirm).toBeEnabled();
    await user.click(confirm);
    expect(onSubmit).toHaveBeenCalledWith({
      recipientIds: [4],
      content: 'Đang xác minh với người bán',
    });
  });
});
