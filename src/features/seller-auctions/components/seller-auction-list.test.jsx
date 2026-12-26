import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { SellerAuctionList } from './seller-auction-list';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn(), delete: vi.fn() },
  getErrorMessage: (e) => e?.message || 'Đã có lỗi xảy ra',
}));

const mockAuctionsResponse = {
  statusCode: 200,
  message: 'OK',
  data: {
    items: [
      {
        auctionId: 901,
        productId: 101,
        productInformation: 'Đồng hồ Rolex Submariner Date 126610LN',
        thumbnailUrl: '/api/files/rolex.jpg',
        startingPrice: 250000000,
        reservePrice: 280000000,
        bidIncrement: 5000000,
        startAt: '2026-10-15T07:00:00Z',
        endAt: '2026-10-17T07:00:00Z',
        status: 'ACTIVE',
        currentPrice: 325000000,
        bidCount: 38,
      },
      {
        auctionId: 902,
        productId: 102,
        productInformation: 'Bình gốm Chu Đậu men lam thế kỷ 15',
        thumbnailUrl: '/api/files/vase.jpg',
        startingPrice: 85000000,
        reservePrice: null,
        bidIncrement: 2000000,
        startAt: '2026-10-20T07:00:00Z',
        endAt: '2026-10-22T07:00:00Z',
        status: 'DRAFT',
        currentPrice: null,
        bidCount: 0,
      },
      {
        auctionId: 903,
        productId: 103,
        productInformation: 'Đồng hồ Patek Philippe Calatrava 5227R',
        thumbnailUrl: '/api/files/patek.jpg',
        startingPrice: 620000000,
        reservePrice: 700000000,
        bidIncrement: 10000000,
        startAt: '2026-10-10T07:00:00Z',
        endAt: '2026-10-12T14:30:00Z',
        status: 'FINISHED',
        currentPrice: 785000000,
        bidCount: 54,
      },
    ],
    totalElements: 3,
    page: 0,
    size: 10,
  },
};

describe('SellerAuctionList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue(mockAuctionsResponse);
  });

  it('hiển thị danh sách phiên đấu giá và thao tác đúng theo từng trạng thái', async () => {
    renderWithProviders(<SellerAuctionList />, { route: '/seller/auctions' });

    const activeTitle = await screen.findByText('Đồng hồ Rolex Submariner Date 126610LN');
    const activeRow = activeTitle.closest('tr');
    expect(within(activeRow).getByRole('link', { name: 'Theo dõi' })).toHaveAttribute(
      'href',
      '/seller/auctions/901/live',
    );
    expect(within(activeRow).getByRole('link', { name: 'Xem' })).toHaveAttribute(
      'href',
      '/seller/auctions/901',
    );
    expect(within(activeRow).queryByRole('link', { name: 'Sửa' })).not.toBeInTheDocument();

    const draftTitle = screen.getByText('Bình gốm Chu Đậu men lam thế kỷ 15');
    const draftRow = draftTitle.closest('tr');
    expect(within(draftRow).getByRole('link', { name: 'Sửa' })).toHaveAttribute(
      'href',
      '/seller/auctions/902/edit',
    );
    expect(
      within(draftRow).getByRole('button', { name: 'Xóa phiên #AUC-902' }),
    ).toBeInTheDocument();

    const finishedTitle = screen.getByText('Đồng hồ Patek Philippe Calatrava 5227R');
    const finishedRow = finishedTitle.closest('tr');
    expect(within(finishedRow).getByRole('link', { name: 'Kết quả' })).toHaveAttribute(
      'href',
      '/seller/auctions/903/result',
    );

    expect(screen.getByRole('link', { name: 'Tạo phiên đấu giá' })).toHaveAttribute(
      'href',
      '/seller/auctions/new',
    );
  });

  it('chỉ hiện nút Đăng lại cho phiên có canRelist', async () => {
    const [active, , finished] = mockAuctionsResponse.data.items;
    api.get.mockResolvedValue({
      ...mockAuctionsResponse,
      data: {
        ...mockAuctionsResponse.data,
        items: [
          { ...active, canRelist: false },
          { ...finished, canRelist: true },
        ],
      },
    });
    renderWithProviders(<SellerAuctionList />, { route: '/seller/auctions' });

    const links = await screen.findAllByRole('link', { name: 'Đăng lại' });
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', '/seller/auctions/new?relistFrom=903');
  });

  it('lọc theo tab trạng thái và từ khóa gọi lại API đúng tham số', async () => {
    const { user } = renderWithProviders(<SellerAuctionList />, { route: '/seller/auctions' });

    await screen.findByText('Đồng hồ Rolex Submariner Date 126610LN');

    await user.click(screen.getByRole('tab', { name: 'Đang diễn ra' }));
    await waitFor(() =>
      expect(api.get).toHaveBeenCalledWith('/seller/auctions', {
        params: { page: 0, size: 10, status: 'ACTIVE' },
      }),
    );

    await user.type(screen.getByLabelText('Tìm kiếm phiên đấu giá'), 'Rolex');
    await user.click(screen.getByRole('button', { name: 'Tìm kiếm' }));

    await waitFor(() =>
      expect(api.get).toHaveBeenCalledWith('/seller/auctions', {
        params: { page: 0, size: 10, status: 'ACTIVE', keyword: 'Rolex' },
      }),
    );
  });

  it('mở popup xác nhận xóa phiên nháp và gọi API xóa khi xác nhận', async () => {
    api.delete.mockResolvedValue({ statusCode: 200, message: 'OK', data: null });

    const { user } = renderWithProviders(<SellerAuctionList />, { route: '/seller/auctions' });
    await screen.findByText('Bình gốm Chu Đậu men lam thế kỷ 15');

    await user.click(screen.getByRole('button', { name: 'Xóa phiên #AUC-902' }));

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Xác nhận xóa phiên' }));

    await waitFor(() => expect(api.delete).toHaveBeenCalledWith('/seller/auctions/902'));
  });

  it('hiển thị trạng thái rỗng khi chưa có phiên đấu giá', async () => {
    api.get.mockResolvedValue({
      statusCode: 200,
      message: 'OK',
      data: { items: [], totalElements: 0, page: 0, size: 10 },
    });

    renderWithProviders(<SellerAuctionList />, { route: '/seller/auctions' });

    expect(await screen.findByText('Chưa có phiên đấu giá nào')).toBeInTheDocument();
  });
});
