import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { SellerProductDetail } from './seller-product-detail';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn(), delete: vi.fn(), post: vi.fn() },
  getErrorMessage: (e) => e?.message || 'Đã có lỗi xảy ra',
}));

const mockConditions = [{ code: 'NEW', label: 'Mới 100%' }];

const setupDetailMocks = (productData) => {
  api.get.mockImplementation((url) => {
    if (url === '/categories/conditions') {
      return Promise.resolve({ statusCode: 200, data: mockConditions });
    }
    if (url === `/seller/products/${productData.productId}`) {
      return Promise.resolve({ statusCode: 200, data: productData });
    }
    return Promise.resolve({ data: null });
  });
};

describe('SellerProductDetail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('hiển thị trạng thái đang chờ phân tích khi aiCheckStatus là PENDING', async () => {
    setupDetailMocks({
      productId: 301,
      productInformation: 'Đồng hồ Patek Philippe Calatrava',
      categoryId: 1,
      categoryName: 'Đồng hồ xa xỉ',
      condition: 'NEW',
      createdAt: '2026-10-12T08:00:00Z',
      aiCheckStatus: 'PENDING',
      images: [
        { imageId: 1, imageUrl: '/api/files/p1.jpg', isAiGenerated: false },
        { imageId: 2, imageUrl: '/api/files/p2.jpg', isAiGenerated: false },
      ],
      approvalStatus: 'AI_CHECKING',
      latestModeration: null,
      canEdit: true,
      canResubmit: false,
      linkedAuctionId: null,
    });

    renderWithProviders(<SellerProductDetail productId="301" />, {
      route: '/seller/products/301',
    });

    expect(
      await screen.findByText(/Đang chờ AI phân tích 2 hình ảnh tải lên/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Đã kiểm tra 2 hình ảnh/i)).not.toBeInTheDocument();
  });

  it('chỉ xác nhận đã kiểm tra toàn bộ ảnh khi aiCheckStatus đạt chuẩn', async () => {
    setupDetailMocks({
      productId: 302,
      productInformation: 'Đồng hồ Audemars Piguet Royal Oak',
      categoryId: 1,
      categoryName: 'Đồng hồ xa xỉ',
      condition: 'NEW',
      createdAt: '2026-10-12T08:00:00Z',
      aiCheckStatus: 'PASS',
      images: [{ imageId: 1, imageUrl: '/api/files/ap1.jpg', isAiGenerated: false }],
      approvalStatus: 'PENDING',
      latestModeration: null,
      canEdit: true,
      canResubmit: false,
      linkedAuctionId: null,
    });

    renderWithProviders(<SellerProductDetail productId="302" />, {
      route: '/seller/products/302',
    });

    expect(await screen.findByText(/Đã kiểm tra 1 hình ảnh tải lên/i)).toBeInTheDocument();
  });
});
