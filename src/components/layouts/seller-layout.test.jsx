import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/testing/test-utils';

import { SellerLayout } from './seller-layout';

const mockMutate = vi.fn();

vi.mock('@/lib/auth', () => ({
  useUser: () => ({
    data: {
      userId: 9,
      fullName: 'Hoàng Gia Luxury',
      email: 'seller@auctionhub.vn',
      roles: ['ROLE_SELLER'],
    },
  }),
  useLogout: () => ({
    mutate: mockMutate,
    isPending: false,
  }),
}));

describe('SellerLayout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('hiển thị đúng 7 mục navbar bên trái theo đúng thứ tự', () => {
    renderWithProviders(
      <SellerLayout>
        <div>Nội dung trang</div>
      </SellerLayout>,
      { route: '/seller/products' },
    );

    const nav = screen.getByRole('navigation', { name: 'Điều hướng người bán' });
    const links = within(nav).getAllByRole('link');
    const expectedLabels = [
      'Tổng quan',
      'Sản phẩm của tôi',
      'Phiên đấu giá',
      'Đơn hàng bán',
      'Doanh thu',
      'Ví của tôi',
      'Hỗ trợ & khiếu nại',
    ];
    expect(links).toHaveLength(expectedLabels.length);
    expectedLabels.forEach((label, index) => {
      expect(links[index]).toHaveAccessibleName(label);
    });
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/seller',
      '/seller/products',
      '/seller/auctions',
      '/seller/orders',
      '/seller/revenue',
      '/seller/wallet',
      '/seller/complaints',
    ]);
  });

  it('có nút chuyển sang giao diện Bidder và nút đăng xuất', async () => {
    const { user } = renderWithProviders(
      <SellerLayout>
        <div>Nội dung trang</div>
      </SellerLayout>,
      { route: '/seller' },
    );

    const bidderLink = screen.getByRole('link', { name: /Chuyển sang giao diện Bidder/i });
    expect(bidderLink).toHaveAttribute('href', '/');

    await user.click(screen.getByRole('button', { name: /Đăng xuất/i }));
    expect(mockMutate).toHaveBeenCalledTimes(1);
  });
});
