import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';
import { renderWithProviders } from '@/testing/test-utils';

import { OrderReviewView } from '../order-review-view';

vi.mock('@/lib/api-client', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe('OrderReviewView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useNotifications.setState({ notifications: [] });
  });

  it('validate và gửi đánh giá khi đơn hàng đủ điều kiện canReview', async () => {
    let submitted = false;
    api.get.mockImplementation(() =>
      Promise.resolve({
        statusCode: 200,
        message: 'OK',
        data: {
          orderId: 7782,
          canReview: !submitted,
          reason: null,
          review: submitted
            ? {
                reviewId: 12,
                rating: 5,
                reviewContent: 'Giao hàng đúng hẹn và đóng gói cẩn thận.',
                createdAt: '2026-10-16T10:00:00Z',
              }
            : null,
          counterpart: {
            role: 'SELLER',
            alias: 'Thăng Long Antique',
          },
        },
      }),
    );

    api.post.mockImplementation(() => {
      submitted = true;
      return Promise.resolve({
        statusCode: 201,
        message: 'Created',
        data: { reviewId: 12, orderId: 7782, rating: 5 },
      });
    });

    const { user } = renderWithProviders(<OrderReviewView orderId="7782" />);

    expect(await screen.findByText('Thăng Long Antique')).toBeInTheDocument();
    expect(screen.getByText('Người bán')).toBeInTheDocument();

    // Bấm gửi khi chưa chọn sao -> báo lỗi validate
    await user.click(screen.getByRole('button', { name: /Gửi đánh giá/i }));
    expect(await screen.findByText('Vui lòng chọn số sao từ 1 đến 5')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();

    // Chọn 5 sao và nhập nội dung hợp lệ
    await user.click(screen.getByRole('radio', { name: '5 sao' }));
    await user.type(
      screen.getByLabelText(/Nội dung nhận xét chi tiết/i),
      'Giao hàng đúng hẹn và đóng gói cẩn thận.',
    );
    await user.click(screen.getByRole('button', { name: /Gửi đánh giá/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/orders/7782/reviews', {
        rating: 5,
        reviewContent: 'Giao hàng đúng hẹn và đóng gói cẩn thận.',
      });
    });

    // Refetch và hiển thị đánh giá đã gửi
    expect(await screen.findByText('Đánh giá bạn đã gửi')).toBeInTheDocument();
    expect(screen.getByText('Giao hàng đúng hẹn và đóng gói cẩn thận.')).toBeInTheDocument();
    expect(useNotifications.getState().notifications).toHaveLength(1);
  });

  it('hiển thị lý do khi không đủ điều kiện đánh giá', async () => {
    api.get.mockResolvedValue({
      statusCode: 200,
      message: 'OK',
      data: {
        orderId: 7783,
        canReview: false,
        reason: 'Chỉ được đánh giá sau khi đơn hàng hoàn tất giao nhận.',
        review: null,
        counterpart: {
          role: 'BIDDER',
          alias: 'Minh Hoàng',
        },
      },
    });

    renderWithProviders(<OrderReviewView orderId="7783" />);

    expect(
      await screen.findByText('Chỉ được đánh giá sau khi đơn hàng hoàn tất giao nhận.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Người mua')).toBeInTheDocument();
  });
});
