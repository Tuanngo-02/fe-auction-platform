import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { ProductModerationList } from '../product-moderation-list';
import { ReasonDialog } from '../reason-dialog';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}));

describe('ProductModerationList', () => {
  beforeEach(() => vi.clearAllMocks());

  it('mặc định lọc sản phẩm chờ duyệt và đổi tab gọi lại API', async () => {
    api.get.mockResolvedValue({
      statusCode: 200,
      data: {
        items: [
          {
            productId: 5001,
            productInformation: 'Đồng hồ Seiko Presage',
            sellerName: 'Nguyễn Văn Seller',
            aiCheckStatus: 'PASSED',
            approvalStatus: 'PENDING',
            createdAt: '2026-11-27T08:30:00Z',
          },
        ],
        totalElements: 1,
        page: 0,
        size: 10,
      },
    });
    const user = userEvent.setup();
    renderWithProviders(<ProductModerationList />);

    expect(await screen.findByText('Đồng hồ Seiko Presage')).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith(
      '/admin/auction/products',
      expect.objectContaining({ params: expect.objectContaining({ approvalStatus: 'PENDING' }) }),
    );

    await user.click(screen.getByRole('tab', { name: 'Từ chối' }));
    await waitFor(() =>
      expect(api.get).toHaveBeenLastCalledWith(
        '/admin/auction/products',
        expect.objectContaining({
          params: expect.objectContaining({ approvalStatus: 'REJECTED' }),
        }),
      ),
    );
  });
});

describe('ReasonDialog', () => {
  it('bắt buộc lý do tối thiểu 5 ký tự trước khi xác nhận', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(
      <ReasonDialog
        isOpen
        onClose={() => {}}
        onSubmit={onSubmit}
        title="Tạm dừng phiên"
        confirmText="Tạm dừng phiên"
      />,
    );
    const confirm = screen.getByRole('button', { name: 'Tạm dừng phiên' });
    expect(confirm).toBeDisabled();
    await user.type(screen.getByLabelText(/Lý do/), 'Nghi ngờ đôn giá');
    expect(confirm).toBeEnabled();
    await user.click(confirm);
    expect(onSubmit).toHaveBeenCalledWith({ reason: 'Nghi ngờ đôn giá', newEndAt: undefined });
  });
});
