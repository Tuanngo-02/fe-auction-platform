import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { RefundsList } from '../refunds-list';

vi.mock('@/lib/api-client', () => ({
  api: {
    get: vi.fn(),
  },
}));

const MOCK_REFUND = {
  refundId: 501,
  paymentId: 901,
  orderId: 8819,
  auctionId: 8992,
  productInformation: 'Bình gốm Chu Đậu cổ thế kỷ 15',
  requestedAmount: 25500000,
  approvedAmount: 25500000,
  refundedAmount: null,
  status: null,
  reason: 'Hủy đơn theo phán quyết tranh chấp',
  createdAt: '2026-10-15T09:00:00Z',
};

describe('RefundsList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('hiển thị bảng hoàn tiền và mở panel chi tiết khi chọn 1 dòng', async () => {
    api.get.mockImplementation((url) => {
      if (url === '/me/refunds') {
        return Promise.resolve({
          statusCode: 200,
          message: 'OK',
          data: {
            items: [MOCK_REFUND],
            totalElements: 1,
            page: 0,
            size: 10,
          },
        });
      }
      if (url === '/me/refunds/501') {
        return Promise.resolve({
          statusCode: 200,
          message: 'OK',
          data: MOCK_REFUND,
        });
      }
      return Promise.reject(new Error(`Unexpected GET ${url}`));
    });

    const { user } = renderWithProviders(<RefundsList />);

    expect(await screen.findByText('Bình gốm Chu Đậu cổ thế kỷ 15')).toBeInTheDocument();
    expect(screen.getByText('#REF-501')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '#REF-501' }));

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/me/refunds/501');
    });
    expect(await screen.findByText('Hủy đơn theo phán quyết tranh chấp')).toBeInTheDocument();
    expect(screen.getByText('#PAY-901')).toBeInTheDocument();
  });

  it('hiển thị trạng thái rỗng khi không có dữ liệu hoàn tiền', async () => {
    api.get.mockResolvedValue({
      statusCode: 200,
      message: 'OK',
      data: {
        items: [],
        totalElements: 0,
        page: 0,
        size: 10,
      },
    });

    renderWithProviders(<RefundsList />);

    expect(await screen.findByText('Chưa có khoản hoàn tiền nào')).toBeInTheDocument();
  });

  it('hiển thị trạng thái lỗi khi gọi API thất bại', async () => {
    api.get.mockRejectedValue(new Error('Network error'));

    renderWithProviders(<RefundsList />);

    expect(
      await screen.findByText('Không thể tải danh sách hoàn tiền. Vui lòng thử lại.'),
    ).toBeInTheDocument();
  });
});
