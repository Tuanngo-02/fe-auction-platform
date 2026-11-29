import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { SellerRevenueDashboard } from './seller-revenue-dashboard';
import { formatPercent, getDateRangePreset } from './statistics-utils';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn() },
  getErrorMessage: (e) => e?.message || 'Đã có lỗi xảy ra',
}));

const mockStatisticsResponse = {
  statusCode: 200,
  message: 'OK',
  data: {
    totalProducts: 32,
    approvedProducts: 28,
    totalAuctions: 18,
    activeAuctions: 3,
    finishedAuctions: 12,
    auctionsWithWinner: 10,
    totalOrders: 10,
    completedOrders: 8,
    totalOrderValue: 2450000000,
    paidValue: 1950000000,
    successRate: 0.833,
    revenueByDay: [
      { date: '2026-10-10', orderValue: 450000000, orderCount: 2 },
      { date: '2026-10-12', orderValue: 785000000, orderCount: 3 },
      { date: '2026-10-15', orderValue: 325000000, orderCount: 1 },
    ],
    auctionsByStatus: [
      { status: 'ACTIVE', count: 3 },
      { status: 'FINISHED', count: 12 },
      { status: 'DRAFT', count: 3 },
    ],
    topProducts: [
      {
        productId: 101,
        productInformation: 'Đồng hồ Patek Philippe Calatrava 5227R',
        winningPrice: 785000000,
      },
      {
        productId: 102,
        productInformation: 'Đồng hồ Rolex Submariner Date 126610LN',
        winningPrice: 325000000,
      },
    ],
  },
};

describe('SellerRevenueDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue(mockStatisticsResponse);
  });

  it('hiển thị đầy đủ thẻ KPI, biểu đồ doanh thu, phân bố phiên và top sản phẩm', async () => {
    renderWithProviders(<SellerRevenueDashboard />, { route: '/seller/revenue' });

    expect(await screen.findByText('83.3%')).toBeInTheDocument();
    expect(screen.getByText('Tổng giá trị đơn')).toBeInTheDocument();
    expect(screen.getByText('Đã thanh toán')).toBeInTheDocument();
    expect(screen.getByText('10 / 12 phiên kết thúc có người thắng')).toBeInTheDocument();

    expect(
      screen.getByRole('img', { name: 'Biểu đồ cột doanh thu theo ngày' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Phân bố phiên theo trạng thái')).toBeInTheDocument();
    expect(screen.getByText('Top sản phẩm giá thắng cao nhất')).toBeInTheDocument();

    const topProductLink = screen.getByRole('link', {
      name: 'Đồng hồ Patek Philippe Calatrava 5227R',
    });
    expect(topProductLink).toHaveAttribute('href', '/seller/products/101');
  });

  it('chuyển khoảng ngày nhanh 7 ngày và 90 ngày gọi lại API với đúng fromDate/toDate', async () => {
    const { user } = renderWithProviders(<SellerRevenueDashboard />, { route: '/seller/revenue' });

    await screen.findByText('83.3%');

    const range7 = getDateRangePreset(7);
    await user.click(screen.getByRole('button', { name: '7 ngày' }));

    await waitFor(() =>
      expect(api.get).toHaveBeenCalledWith('/seller/statistics', {
        params: { fromDate: range7.fromDate, toDate: range7.toDate },
      }),
    );

    const range90 = getDateRangePreset(90);
    await user.click(screen.getByRole('button', { name: '90 ngày' }));

    await waitFor(() =>
      expect(api.get).toHaveBeenCalledWith('/seller/statistics', {
        params: { fromDate: range90.fromDate, toDate: range90.toDate },
      }),
    );
  });

  it('hiển thị đúng tỉ lệ thành công 100% khi API trả về successRate = 1', async () => {
    expect(formatPercent(1)).toBe('100%');
    expect(formatPercent(0.83)).toBe('83%');
    expect(formatPercent(0.833)).toBe('83.3%');
    expect(formatPercent(0)).toBe('0%');

    api.get.mockResolvedValueOnce({
      ...mockStatisticsResponse,
      data: { ...mockStatisticsResponse.data, successRate: 1 },
    });

    renderWithProviders(<SellerRevenueDashboard />, { route: '/seller/revenue' });
    expect(await screen.findByText('100%')).toBeInTheDocument();
  });

  it('hiển thị đúng tỉ lệ thành công 50% khi API trả về successRate = 0.5', async () => {
    expect(formatPercent(0.5)).toBe('50%');

    api.get.mockResolvedValueOnce({
      ...mockStatisticsResponse,
      data: { ...mockStatisticsResponse.data, successRate: 0.5 },
    });

    renderWithProviders(<SellerRevenueDashboard />, { route: '/seller/revenue' });
    expect(await screen.findByText('50%')).toBeInTheDocument();
  });

  it('hiển thị thông báo lỗi khi tải thống kê thất bại', async () => {
    api.get.mockRejectedValue(new Error('Không thể kết nối máy chủ'));

    renderWithProviders(<SellerRevenueDashboard />, { route: '/seller/revenue' });

    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText('Không thể tải dữ liệu thống kê')).toBeInTheDocument();
    expect(within(alert).getByText('Không thể kết nối máy chủ')).toBeInTheDocument();
  });
});
