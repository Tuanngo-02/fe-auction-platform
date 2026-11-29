import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { SellerProductList } from './seller-product-list';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn(), delete: vi.fn() },
  getErrorMessage: (e) => e?.message || 'Đã có lỗi xảy ra',
}));

const mockCategories = [
  { categoryId: 1, categoryName: 'Đồng hồ xa xỉ' },
  { categoryId: 2, categoryName: 'Đồ cổ & Gốm sứ' },
];

const mockConditions = [
  { code: 'NEW', label: 'Mới 100%' },
  { code: 'LIKE_NEW', label: 'Như mới 99%' },
];

const mockProductsResponse = {
  statusCode: 200,
  message: 'OK',
  data: {
    items: [
      {
        productId: 101,
        productInformation: 'Đồng hồ Rolex Submariner Date 126610LN chính hãng',
        thumbnailUrl: '/api/files/rolex.jpg',
        categoryId: 1,
        categoryName: 'Đồng hồ xa xỉ',
        condition: 'LIKE_NEW',
        aiCheckStatus: 'PASS',
        approvalStatus: 'APPROVED',
        createdAt: '2026-10-12T07:30:00Z',
        imageCount: 4,
      },
      {
        productId: 102,
        productInformation: 'Bình gốm Chu Đậu men lam vẽ tay thế kỷ 15',
        thumbnailUrl: '/api/files/vase.jpg',
        categoryId: 2,
        categoryName: 'Đồ cổ & Gốm sứ',
        condition: 'NEW',
        aiCheckStatus: 'FLAGGED',
        approvalStatus: 'REJECTED',
        createdAt: '2026-10-10T09:00:00Z',
        imageCount: 2,
      },
    ],
    totalElements: 2,
    page: 0,
    size: 10,
  },
};

const setupApiMocks = (productsPayload = mockProductsResponse, productDetailsById = {}) => {
  api.get.mockImplementation((url) => {
    if (url === '/categories') {
      return Promise.resolve({ statusCode: 200, data: mockCategories });
    }
    if (url === '/categories/conditions') {
      return Promise.resolve({ statusCode: 200, data: mockConditions });
    }
    if (url === '/seller/products') {
      return Promise.resolve(productsPayload);
    }
    const detailMatch = /^\/seller\/products\/(\d+)$/.exec(url);
    if (detailMatch) {
      const detail = productDetailsById[detailMatch[1]] ?? null;
      return Promise.resolve({ statusCode: 200, message: 'OK', data: detail });
    }
    return Promise.resolve({ data: null });
  });
};

describe('SellerProductList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('hiển thị danh sách sản phẩm từ API cùng trạng thái duyệt và nút đăng tải', async () => {
    setupApiMocks();
    renderWithProviders(<SellerProductList />, { route: '/seller/products' });

    expect(
      await screen.findByText('Đồng hồ Rolex Submariner Date 126610LN chính hãng'),
    ).toBeInTheDocument();
    expect(screen.getByText('Bình gốm Chu Đậu men lam vẽ tay thế kỷ 15')).toBeInTheDocument();
    expect(screen.getByText('#PRD-101')).toBeInTheDocument();
    expect(await screen.findByText('Như mới 99%')).toBeInTheDocument();
    expect(screen.getByText('Ảnh đạt chuẩn')).toBeInTheDocument();
    expect(screen.getByText('Nghi ngờ ảnh AI')).toBeInTheDocument();

    const createLink = screen.getByRole('link', { name: 'Đăng tải sản phẩm' });
    expect(createLink).toHaveAttribute('href', '/seller/products/new');
  });

  it('lọc theo trạng thái duyệt và từ khóa gọi lại API với đúng tham số', async () => {
    setupApiMocks();
    const { user } = renderWithProviders(<SellerProductList />, { route: '/seller/products' });

    await screen.findByText('Đồng hồ Rolex Submariner Date 126610LN chính hãng');

    await user.selectOptions(screen.getByLabelText('Lọc theo trạng thái duyệt'), 'PENDING');
    await waitFor(() =>
      expect(api.get).toHaveBeenCalledWith('/seller/products', {
        params: { page: 0, size: 10, approvalStatus: 'PENDING' },
      }),
    );

    await user.type(screen.getByLabelText('Tìm kiếm sản phẩm'), 'Rolex');
    await user.click(screen.getByRole('button', { name: 'Tìm kiếm' }));

    await waitFor(() =>
      expect(api.get).toHaveBeenCalledWith('/seller/products', {
        params: { page: 0, size: 10, approvalStatus: 'PENDING', keyword: 'Rolex' },
      }),
    );
  });

  it('mở popup xác nhận xóa và gọi API xóa sản phẩm khi xác nhận', async () => {
    setupApiMocks();
    api.delete.mockResolvedValue({ statusCode: 200, message: 'OK', data: null });

    const { user } = renderWithProviders(<SellerProductList />, { route: '/seller/products' });
    await screen.findByText('Đồng hồ Rolex Submariner Date 126610LN chính hãng');

    await user.click(screen.getByRole('button', { name: 'Xóa sản phẩm #PRD-101' }));

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Hành động này không thể hoàn tác/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Xác nhận xóa sản phẩm' }));

    await waitFor(() => expect(api.delete).toHaveBeenCalledWith('/seller/products/101'));
  });

  it('hiển thị trạng thái rỗng khi chưa có sản phẩm', async () => {
    setupApiMocks({
      statusCode: 200,
      message: 'OK',
      data: { items: [], totalElements: 0, page: 0, size: 10 },
    });

    renderWithProviders(<SellerProductList />, { route: '/seller/products' });

    expect(await screen.findByText('Chưa có sản phẩm nào')).toBeInTheDocument();
  });

  it('ẩn nút Sửa với sản phẩm APPROVED và hiện nút Sửa với sản phẩm AI_CHECKING khi canEdit=true', async () => {
    setupApiMocks(
      {
        statusCode: 200,
        message: 'OK',
        data: {
          items: [
            {
              productId: 201,
              productInformation: 'Sản phẩm đã duyệt không được sửa',
              thumbnailUrl: '/api/files/approved.jpg',
              categoryId: 1,
              categoryName: 'Đồng hồ xa xỉ',
              condition: 'NEW',
              aiCheckStatus: 'PASS',
              approvalStatus: 'APPROVED',
              createdAt: '2026-10-12T07:30:00Z',
              imageCount: 2,
            },
            {
              productId: 202,
              productInformation: 'Sản phẩm đang kiểm tra AI vẫn được sửa',
              thumbnailUrl: '/api/files/checking.jpg',
              categoryId: 2,
              categoryName: 'Đồ cổ & Gốm sứ',
              condition: 'LIKE_NEW',
              aiCheckStatus: 'PENDING',
              approvalStatus: 'AI_CHECKING',
              createdAt: '2026-10-12T08:00:00Z',
              imageCount: 3,
            },
          ],
          totalElements: 2,
          page: 0,
          size: 10,
        },
      },
      {
        202: { productId: 202, canEdit: true, linkedAuctionId: null },
      },
    );

    renderWithProviders(<SellerProductList />, { route: '/seller/products' });

    const approvedTitle = await screen.findByText('Sản phẩm đã duyệt không được sửa');
    const approvedRow = approvedTitle.closest('tr');
    expect(within(approvedRow).queryByRole('link', { name: 'Sửa' })).not.toBeInTheDocument();

    const aiCheckingTitle = screen.getByText('Sản phẩm đang kiểm tra AI vẫn được sửa');
    const aiCheckingRow = aiCheckingTitle.closest('tr');
    const editLink = await within(aiCheckingRow).findByRole('link', { name: 'Sửa' });
    expect(editLink).toHaveAttribute('href', '/seller/products/202/edit');
    expect(api.get).not.toHaveBeenCalledWith('/seller/products/201');
  });

  it('dùng canEdit từ API chi tiết để phân biệt hai sản phẩm AI_CHECKING có và chưa gắn phiên', async () => {
    setupApiMocks(
      {
        statusCode: 200,
        message: 'OK',
        data: {
          items: [
            {
              productId: 301,
              productInformation: 'Sản phẩm AI_CHECKING chưa gắn phiên',
              thumbnailUrl: '/api/files/checking-editable.jpg',
              categoryId: 1,
              categoryName: 'Đồng hồ xa xỉ',
              condition: 'NEW',
              aiCheckStatus: 'PENDING',
              approvalStatus: 'AI_CHECKING',
              createdAt: '2026-10-12T08:10:00Z',
              imageCount: 2,
            },
            {
              productId: 302,
              productInformation: 'Sản phẩm AI_CHECKING đã gắn phiên',
              thumbnailUrl: '/api/files/checking-linked.jpg',
              categoryId: 2,
              categoryName: 'Đồ cổ & Gốm sứ',
              condition: 'LIKE_NEW',
              aiCheckStatus: 'PENDING',
              approvalStatus: 'AI_CHECKING',
              createdAt: '2026-10-12T08:20:00Z',
              imageCount: 3,
            },
          ],
          totalElements: 2,
          page: 0,
          size: 10,
        },
      },
      {
        301: { productId: 301, canEdit: true, linkedAuctionId: null },
        302: { productId: 302, canEdit: false, linkedAuctionId: 901 },
      },
    );

    renderWithProviders(<SellerProductList />, { route: '/seller/products' });

    const editableTitle = await screen.findByText('Sản phẩm AI_CHECKING chưa gắn phiên');
    const editableRow = editableTitle.closest('tr');
    const editLink = await within(editableRow).findByRole('link', { name: 'Sửa' });
    expect(editLink).toHaveAttribute('href', '/seller/products/301/edit');

    await waitFor(() => expect(api.get).toHaveBeenCalledWith('/seller/products/302'));
    const linkedTitle = screen.getByText('Sản phẩm AI_CHECKING đã gắn phiên');
    const linkedRow = linkedTitle.closest('tr');
    expect(within(linkedRow).queryByRole('link', { name: 'Sửa' })).not.toBeInTheDocument();
  });
});
