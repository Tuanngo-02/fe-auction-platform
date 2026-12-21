import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { CategoryManagement } from '../category-management';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
  getErrorMessage: (error) => error?.response?.data?.detail || 'Đã có lỗi xảy ra',
}));

const CATEGORIES = [
  { categoryId: 1, categoryName: 'Đồng hồ', productCount: 3 },
  { categoryId: 13, categoryName: 'Đồ gỗ', productCount: 0 },
];

describe('CategoryManagement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue({ statusCode: 200, data: CATEGORIES });
  });

  it('chỉ cho xóa danh mục chưa có sản phẩm', async () => {
    renderWithProviders(<CategoryManagement />);

    const inUseRow = (await screen.findByText('Đồng hồ')).closest('tr');
    const emptyRow = screen.getByText('Đồ gỗ').closest('tr');
    expect(within(inUseRow).getByRole('button', { name: 'Xóa' })).toBeDisabled();
    expect(within(emptyRow).getByRole('button', { name: 'Xóa' })).toBeEnabled();
    expect(api.get).toHaveBeenCalledWith('/admin/auction/categories');
  });

  it('thêm danh mục: chuẩn hóa khoảng trắng và hiện lỗi trùng tên từ BE', async () => {
    api.post.mockRejectedValueOnce({
      response: { status: 400, data: { detail: 'Danh mục "Đồng hồ" đã tồn tại' } },
    });
    api.post.mockResolvedValueOnce({ statusCode: 201, data: { categoryId: 14 } });
    const user = userEvent.setup();
    renderWithProviders(<CategoryManagement />);

    await user.click(await screen.findByRole('button', { name: /Thêm danh mục/ }));
    const input = screen.getByLabelText(/Tên danh mục/);
    await user.type(input, '  đồng   hồ ');
    await user.click(screen.getByRole('button', { name: 'Thêm' }));

    expect(await screen.findByText('Danh mục "Đồng hồ" đã tồn tại')).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith(
      '/admin/auction/categories',
      { categoryName: 'đồng hồ' },
      { skipErrorNotification: true },
    );

    await user.clear(input);
    await user.type(input, 'Đồ da');
    await user.click(screen.getByRole('button', { name: 'Thêm' }));
    await waitFor(() => expect(screen.queryByLabelText(/Tên danh mục/)).not.toBeInTheDocument());
  });
});
