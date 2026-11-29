import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { ProductCreateForm } from './product-create-form';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn(), post: vi.fn() },
  getErrorMessage: (e) => e?.message || 'Đã có lỗi xảy ra',
}));

const mockCategories = [
  { categoryId: 1, categoryName: 'Đồng hồ xa xỉ' },
  { categoryId: 2, categoryName: 'Đồ cổ & Gốm sứ' },
];

const mockConditions = [
  { code: 'NEW', label: 'Mới 100% nguyên hộp' },
  { code: 'USED', label: 'Đã qua sử dụng' },
];

const setupReferenceMocks = () => {
  api.get.mockImplementation((url) => {
    if (url === '/categories') {
      return Promise.resolve({ statusCode: 200, data: mockCategories });
    }
    if (url === '/categories/conditions') {
      return Promise.resolve({ statusCode: 200, data: mockConditions });
    }
    return Promise.resolve({ data: null });
  });
};

describe('ProductCreateForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setupReferenceMocks();
  });

  it('hiển thị lỗi validate Zod khi bỏ trống các trường bắt buộc và chưa tải ảnh', async () => {
    const { user } = renderWithProviders(<ProductCreateForm />, { route: '/seller/products/new' });

    await screen.findByText('Mới 100% nguyên hộp');

    await user.click(screen.getByRole('button', { name: 'Đăng tải sản phẩm' }));

    expect(
      await screen.findByText('Thông tin sản phẩm phải có ít nhất 5 ký tự'),
    ).toBeInTheDocument();
    expect(screen.getByText('Vui lòng chọn danh mục sản phẩm')).toBeInTheDocument();
    expect(screen.getByText('Vui lòng chọn tình trạng sản phẩm')).toBeInTheDocument();
    expect(screen.getByText('Vui lòng tải lên ít nhất 1 hình ảnh sản phẩm')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('tải ảnh qua /files và gửi form tạo sản phẩm đúng hợp đồng API', async () => {
    api.post.mockImplementation((url) => {
      if (url === '/files') {
        return Promise.resolve({
          statusCode: 201,
          message: 'Created',
          data: {
            fileUrl: '/api/files/watch-1.jpg',
            fileName: 'watch-1.jpg',
            size: 12345,
          },
        });
      }
      if (url === '/seller/products') {
        return Promise.resolve({
          statusCode: 201,
          message: 'Created',
          data: { productId: 555, approvalStatus: 'PENDING' },
        });
      }
      return Promise.resolve({ data: null });
    });

    const { user } = renderWithProviders(<ProductCreateForm />, { route: '/seller/products/new' });

    await screen.findByText('Mới 100% nguyên hộp');
    await screen.findByRole('option', { name: 'Đồng hồ xa xỉ' });

    await user.type(
      screen.getByLabelText(/Thông tin sản phẩm/i),
      'Đồng hồ Omega Speedmaster Moonwatch chính hãng đầy đủ hộp sổ',
    );
    await user.selectOptions(screen.getByLabelText(/Danh mục sản phẩm/i), '1');
    await user.click(screen.getByLabelText('Mới 100% nguyên hộp'));

    const file = new File(['dummy-image-content'], 'watch-1.jpg', { type: 'image/jpeg' });
    const fileInput = screen.getByLabelText(/Tải ảnh lên hoặc kéo thả vào đây/i);
    await user.upload(fileInput, file);

    expect(await screen.findByAltText('watch-1.jpg')).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith('/files', expect.any(FormData));

    const uploadedFormData = api.post.mock.calls.find(([url]) => url === '/files')?.[1];
    expect(uploadedFormData.get('purpose')).toBe('PRODUCT_IMAGE');

    await user.click(screen.getByRole('button', { name: 'Đăng tải sản phẩm' }));

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith('/seller/products', {
        productInformation: 'Đồng hồ Omega Speedmaster Moonwatch chính hãng đầy đủ hộp sổ',
        categoryId: 1,
        condition: 'NEW',
        imageUrls: ['/api/files/watch-1.jpg'],
      }),
    );
  });

  it('giữ đúng danh sách ảnh khi xóa ảnh cũ trong lúc ảnh mới đang tải lên', async () => {
    let resolveUploadB;
    let uploadCallCount = 0;

    api.post.mockImplementation((url) => {
      if (url === '/files') {
        uploadCallCount += 1;
        if (uploadCallCount === 1) {
          return Promise.resolve({
            statusCode: 201,
            message: 'Created',
            data: {
              fileUrl: '/api/files/watch-a.jpg',
              fileName: 'watch-a.jpg',
              size: 1000,
            },
          });
        }
        return new Promise((resolve) => {
          resolveUploadB = resolve;
        });
      }
      if (url === '/seller/products') {
        return Promise.resolve({
          statusCode: 201,
          message: 'Created',
          data: { productId: 556, approvalStatus: 'AI_CHECKING' },
        });
      }
      return Promise.resolve({ data: null });
    });

    const { user } = renderWithProviders(<ProductCreateForm />, { route: '/seller/products/new' });

    await screen.findByText('Mới 100% nguyên hộp');
    await screen.findByRole('option', { name: 'Đồng hồ xa xỉ' });

    const fileInput = screen.getByLabelText(/Tải ảnh lên hoặc kéo thả vào đây/i);
    const fileA = new File(['image-a'], 'watch-a.jpg', { type: 'image/jpeg' });
    await user.upload(fileInput, fileA);

    expect(await screen.findByAltText('watch-a.jpg')).toBeInTheDocument();

    const fileB = new File(['image-b'], 'watch-b.jpg', { type: 'image/jpeg' });
    await user.upload(fileInput, fileB);

    await user.click(screen.getByRole('button', { name: 'Xóa ảnh 1' }));
    expect(screen.queryByAltText('watch-a.jpg')).not.toBeInTheDocument();

    resolveUploadB({
      statusCode: 201,
      message: 'Created',
      data: {
        fileUrl: '/api/files/watch-b.jpg',
        fileName: 'watch-b.jpg',
        size: 2000,
      },
    });

    expect(await screen.findByAltText('watch-b.jpg')).toBeInTheDocument();
    expect(screen.queryByAltText('watch-a.jpg')).not.toBeInTheDocument();

    await user.type(
      screen.getByLabelText(/Thông tin sản phẩm/i),
      'Đồng hồ cổ Omega Seamaster bản giới hạn',
    );
    await user.selectOptions(screen.getByLabelText(/Danh mục sản phẩm/i), '1');
    await user.click(screen.getByLabelText('Mới 100% nguyên hộp'));
    await user.click(screen.getByRole('button', { name: 'Đăng tải sản phẩm' }));

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith('/seller/products', {
        productInformation: 'Đồng hồ cổ Omega Seamaster bản giới hạn',
        categoryId: 1,
        condition: 'NEW',
        imageUrls: ['/api/files/watch-b.jpg'],
      }),
    );
  });
});
