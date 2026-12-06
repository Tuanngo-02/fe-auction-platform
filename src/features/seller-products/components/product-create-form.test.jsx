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
  { code: 'NEW', label: 'Mới 100% nguyên hộp', description: 'Chưa qua sử dụng, fullbox' },
  { code: 'ANTIQUE', label: 'Cổ vật nguyên bản', description: 'Đã qua giám định lịch sử' },
];

const setupMocks = () => {
  api.get.mockImplementation((url) => {
    if (url === '/categories') return Promise.resolve({ statusCode: 200, data: mockCategories });
    if (url === '/categories/conditions') {
      return Promise.resolve({ statusCode: 200, data: mockConditions });
    }
    return Promise.resolve({ data: null });
  });
  api.post.mockImplementation((url) => {
    if (url === '/files') {
      return Promise.resolve({
        statusCode: 201,
        data: { fileUrl: '/api/files/watch-1.jpg', fileName: 'watch-1.jpg', size: 1 },
      });
    }
    if (url === '/seller/products') {
      return Promise.resolve({
        statusCode: 201,
        data: { productId: 555, approvalStatus: 'PENDING' },
      });
    }
    return Promise.resolve({ data: null });
  });
};

const fillProductInfo = async (user) => {
  await user.type(screen.getByLabelText(/Tên sản phẩm/), 'Đồng hồ Patek Philippe Calatrava 5227R');
  await user.selectOptions(screen.getByLabelText(/Danh mục sản phẩm/), '1');
  await user.click(screen.getByLabelText(/Mới 100% nguyên hộp/));
  await user.type(screen.getByLabelText('Thương hiệu'), 'Patek Philippe');
  await user.type(screen.getByLabelText('Năm sản xuất'), '2022');
  await user.type(screen.getByLabelText('Xuất xứ'), 'Thụy Sĩ');
  await user.type(
    screen.getByLabelText(/Mô tả chi tiết/),
    'Fullbox, sổ bảo hành, máy chạy chuẩn, kính sapphire.',
  );
};

describe('ProductCreateForm (SEL-02)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setupMocks();
  });

  it('hiển thị đủ các khối theo thiết kế và báo lỗi khi bỏ trống', async () => {
    const { user } = renderWithProviders(<ProductCreateForm />, { route: '/seller/products/new' });
    await screen.findByText('Mới 100% nguyên hộp');

    expect(screen.getByText('Thông tin chi tiết sản phẩm')).toBeInTheDocument();
    expect(screen.getByText('Tùy chọn tạo phiên đấu giá tự động')).toBeInTheDocument();
    expect(screen.getByText('Hình ảnh thực tế')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lưu nháp sản phẩm' })).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /Gửi thẩm định & Đặt lịch phiên tự động/ }),
    );

    expect(await screen.findByText('Tên sản phẩm phải có ít nhất 5 ký tự')).toBeInTheDocument();
    expect(screen.getByText('Vui lòng chọn danh mục sản phẩm')).toBeInTheDocument();
    expect(screen.getByText('Mô tả chi tiết phải có ít nhất 20 ký tự')).toBeInTheDocument();
    expect(screen.getByText('Nhập giá khởi điểm lớn hơn 0')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalledWith('/seller/products', expect.anything());
  });

  it('gửi thẩm định kèm ảnh và cấu hình phiên tự động', async () => {
    const { user } = renderWithProviders(<ProductCreateForm />, { route: '/seller/products/new' });
    await screen.findByText('Mới 100% nguyên hộp');
    await fillProductInfo(user);

    await user.type(screen.getByLabelText(/Giá khởi điểm/), '620000000');
    expect(screen.getByLabelText(/Giá khởi điểm/)).toHaveValue('620.000.000');
    await user.type(screen.getByLabelText(/Giá sàn bảo lưu/), '700000000');
    await user.type(screen.getByLabelText(/Bước giá tối thiểu/), '10000000');

    const file = new File(['img'], 'watch-1.jpg', { type: 'image/jpeg' });
    await user.upload(document.querySelector('input[type="file"]'), file);
    await screen.findByAltText('watch-1.jpg');

    await user.click(
      screen.getByRole('button', { name: /Gửi thẩm định & Đặt lịch phiên tự động/ }),
    );

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith(
        '/seller/products',
        expect.objectContaining({
          productName: 'Đồng hồ Patek Philippe Calatrava 5227R',
          brand: 'Patek Philippe',
          manufactureYear: '2022',
          origin: 'Thụy Sĩ',
          categoryId: 1,
          condition: 'NEW',
          imageUrls: ['/api/files/watch-1.jpg'],
          saveAsDraft: false,
          autoAuction: expect.objectContaining({
            enabled: true,
            auctionType: 'ENGLISH',
            startingPrice: 620000000,
            reservePrice: 700000000,
            bidIncrement: 10000000,
            durationHours: 48,
            startMode: 'AFTER_APPROVAL',
          }),
        }),
      ),
    );
  });

  it('lưu nháp không cần ảnh khi tắt phiên tự động', async () => {
    const { user } = renderWithProviders(<ProductCreateForm />, { route: '/seller/products/new' });
    await screen.findByText('Mới 100% nguyên hộp');
    await fillProductInfo(user);
    await user.click(screen.getByLabelText(/Tự động tạo và lên lịch phiên đấu giá/));
    expect(screen.queryByLabelText(/Giá khởi điểm/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Gửi thẩm định' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Lưu nháp sản phẩm' }));

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith(
        '/seller/products',
        expect.objectContaining({
          saveAsDraft: true,
          imageUrls: [],
          autoAuction: { enabled: false },
        }),
      ),
    );
  });
});
