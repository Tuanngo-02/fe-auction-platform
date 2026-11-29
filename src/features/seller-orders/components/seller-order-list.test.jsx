import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { SellerOrderList } from './seller-order-list';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn() },
  getErrorMessage: (e) => e?.message || 'Đã có lỗi xảy ra',
}));

const mockOrdersResponse = {
  statusCode: 200,
  message: 'OK',
  data: {
    items: [
      {
        orderId: 7782,
        auctionId: 8992,
        productId: 101,
        productInformation: 'Đồng hồ Patek Philippe Calatrava 5227R',
        thumbnailUrl: '/api/files/patek.jpg',
        winningPrice: 785000000,
        buyerAlias: 'N***7',
        orderStatus: 'PAID',
        paymentStatus: 'PAID',
        createdAt: '2026-10-12T14:35:00Z',
      },
      {
        orderId: 7780,
        auctionId: 8985,
        productId: 102,
        productInformation: 'Đồng hồ Rolex Submariner Date 126610LN',
        thumbnailUrl: '/api/files/rolex.jpg',
        winningPrice: 325000000,
        buyerAlias: 'T***4',
        orderStatus: 'PENDING_PAYMENT',
        paymentStatus: 'PENDING',
        createdAt: '2026-10-12T11:20:00Z',
      },
    ],
    totalElements: 2,
    page: 0,
    size: 10,
  },
};

describe('SellerOrderList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue(mockOrdersResponse);
  });

  it('hiển thị danh sách đơn hàng bán với mã đơn, người mua, trạng thái và liên kết chi tiết', async () => {
    renderWithProviders(<SellerOrderList />, { route: '/seller/orders' });

    const firstTitle = await screen.findByText('Đồng hồ Patek Philippe Calatrava 5227R');
    const firstRow = firstTitle.closest('tr');

    expect(within(firstRow).getByText('#ORD-7782')).toBeInTheDocument();
    expect(within(firstRow).getByText('N***7')).toBeInTheDocument();
    expect(within(firstRow).getByRole('link', { name: /Xem/i })).toHaveAttribute(
      'href',
      '/seller/orders/7782',
    );
    expect(within(firstRow).getByRole('link', { name: 'Phiên #AUC-8992' })).toHaveAttribute(
      'href',
      '/seller/auctions/8992/result',
    );

    const secondTitle = screen.getByText('Đồng hồ Rolex Submariner Date 126610LN');
    const secondRow = secondTitle.closest('tr');
    expect(within(secondRow).getByText('#ORD-7780')).toBeInTheDocument();
    expect(within(secondRow).getByText('T***4')).toBeInTheDocument();
  });

  it('lọc theo trạng thái đơn, trạng thái thanh toán và từ khóa gọi lại API đúng tham số', async () => {
    const { user } = renderWithProviders(<SellerOrderList />, { route: '/seller/orders' });

    await screen.findByText('Đồng hồ Patek Philippe Calatrava 5227R');

    await user.click(screen.getByRole('tab', { name: 'Đã thanh toán' }));
    await waitFor(() =>
      expect(api.get).toHaveBeenCalledWith('/seller/orders', {
        params: { page: 0, size: 10, orderStatus: 'PAID' },
      }),
    );

    await user.selectOptions(screen.getByLabelText('Lọc theo trạng thái thanh toán'), 'PAID');
    await waitFor(() =>
      expect(api.get).toHaveBeenCalledWith('/seller/orders', {
        params: { page: 0, size: 10, orderStatus: 'PAID', paymentStatus: 'PAID' },
      }),
    );

    await user.type(screen.getByLabelText('Tìm kiếm đơn hàng'), 'Patek');
    await user.click(screen.getByRole('button', { name: 'Tìm kiếm' }));

    await waitFor(() =>
      expect(api.get).toHaveBeenCalledWith('/seller/orders', {
        params: {
          page: 0,
          size: 10,
          orderStatus: 'PAID',
          paymentStatus: 'PAID',
          keyword: 'Patek',
        },
      }),
    );
  });

  it('hiển thị trạng thái rỗng khi chưa có đơn hàng bán', async () => {
    api.get.mockResolvedValue({
      statusCode: 200,
      message: 'OK',
      data: { items: [], totalElements: 0, page: 0, size: 10 },
    });

    renderWithProviders(<SellerOrderList />, { route: '/seller/orders' });

    expect(await screen.findByText('Chưa có đơn hàng bán nào')).toBeInTheDocument();
  });

  it('hiển thị thông báo lỗi khi gọi API thất bại', async () => {
    api.get.mockRejectedValue(new Error('Lỗi kết nối máy chủ'));

    renderWithProviders(<SellerOrderList />, { route: '/seller/orders' });

    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText('Không thể tải danh sách đơn hàng bán')).toBeInTheDocument();
    expect(within(alert).getByText('Lỗi kết nối máy chủ')).toBeInTheDocument();
  });
});
