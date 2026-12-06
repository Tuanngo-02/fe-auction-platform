import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { ResubmitProductDialog } from './resubmit-product-dialog';

vi.mock('@/lib/api-client', () => ({
  api: { post: vi.fn() },
  getErrorMessage: (e) => e?.message || 'Đã có lỗi xảy ra',
}));

const mockProduct = {
  productId: 401,
  productInformation: 'Bình gốm cổ Chu Đậu',
  categoryName: 'Đồ cổ & Gốm sứ',
  approvalStatus: 'WAITING_SUPPLEMENT',
  images: [{ imageId: 1, imageUrl: '/api/files/vase.jpg', isAiGenerated: false }],
  latestModeration: {
    decision: 'WAITING_SUPPLEMENT',
    reason: 'Cần bổ sung thêm ảnh chụp đáy bình',
    decidedAt: '2026-10-12T09:00:00Z',
  },
};

describe('ResubmitProductDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('cho phép gửi lại kiểm duyệt không cần ghi chú và hiển thị bộ đếm 500 ký tự', async () => {
    api.post.mockResolvedValue({
      statusCode: 200,
      message: 'OK',
      data: { productId: 401, approvalStatus: 'PENDING' },
    });

    const onClose = vi.fn();
    const onResubmitted = vi.fn();
    const { user } = renderWithProviders(
      <ResubmitProductDialog
        product={mockProduct}
        isOpen
        onClose={onClose}
        onResubmitted={onResubmitted}
      />,
    );

    expect(screen.getByText('(không bắt buộc)')).toBeInTheDocument();
    expect(screen.getByText('0/500 ký tự')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Xác nhận gửi lại kiểm duyệt' }));

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith('/seller/products/401/resubmit', {
        note: undefined,
      }),
    );
    expect(onClose).toHaveBeenCalled();
    expect(onResubmitted).toHaveBeenCalled();
  });

  it('chặn gửi khi ghi chú vượt quá 500 ký tự', async () => {
    const { user } = renderWithProviders(
      <ResubmitProductDialog product={mockProduct} isOpen onClose={vi.fn()} />,
    );

    const textarea = screen.getByLabelText(/Ghi chú gửi lại kiểm duyệt/i);
    fireEvent.change(textarea, { target: { value: 'a'.repeat(501) } });

    expect(screen.getByText('501/500 ký tự')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Xác nhận gửi lại kiểm duyệt' }));

    expect(await screen.findByText('Ghi chú tối đa 500 ký tự')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });
});
