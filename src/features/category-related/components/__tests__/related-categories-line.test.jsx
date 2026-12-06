import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { RelatedCategoriesLine } from '@/features/category-related/components/related-categories-line';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn() },
}));

describe('RelatedCategoriesLine', () => {
  beforeEach(() => vi.clearAllMocks());

  it('hiện các danh mục liên quan và gọi onSelect khi bấm', async () => {
    api.get.mockResolvedValue({
      data: {
        categoryId: 1,
        categoryName: 'Đồng hồ',
        related: [
          { categoryId: 5, categoryName: 'Máy ảnh', score: 0.67, coUsers: 4 },
          { categoryId: 2, categoryName: 'Trang sức', score: 0.33, coUsers: 3 },
        ],
      },
    });
    const onSelect = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<RelatedCategoriesLine categoryId="1" onSelect={onSelect} />);

    expect(await screen.findByText('Người quan tâm Đồng hồ cũng xem:')).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith('/categories/1/related');
    await user.click(screen.getByRole('button', { name: 'Máy ảnh' }));
    expect(onSelect).toHaveBeenCalledWith('5');
  });

  it('ẩn khi chưa có danh mục liên quan', async () => {
    api.get.mockResolvedValue({ data: { categoryId: 3, categoryName: 'Gốm sứ', related: [] } });
    renderWithProviders(<RelatedCategoriesLine categoryId="3" />);

    await waitFor(() => expect(api.get).toHaveBeenCalled());
    expect(screen.queryByText(/cũng xem/)).not.toBeInTheDocument();
  });

  it('không gọi API khi chưa chọn danh mục', () => {
    renderWithProviders(<RelatedCategoriesLine categoryId="" />);
    expect(api.get).not.toHaveBeenCalled();
  });
});
