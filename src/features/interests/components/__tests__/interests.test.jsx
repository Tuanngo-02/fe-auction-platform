import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { saveInterests } from '@/features/interests/api/interests';
import { InterestOnboardingDialog } from '@/features/interests/components/interest-onboarding-dialog';
import { InterestsPicker } from '@/features/interests/components/interests-picker';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn(), put: vi.fn(), post: vi.fn() },
}));

vi.mock('@/lib/auth', () => ({
  useUser: vi.fn(),
}));

const { useUser } = await import('@/lib/auth');

const CATEGORIES = [
  { categoryId: 1, categoryName: 'Đồng hồ' },
  { categoryId: 2, categoryName: 'Trang sức' },
  { categoryId: 3, categoryName: 'Gốm sứ' },
  { categoryId: 4, categoryName: 'Tranh & Thư pháp' },
  { categoryId: 5, categoryName: 'Máy ảnh & Ống kính' },
  { categoryId: 6, categoryName: 'Laptop & Máy tính' },
];

const mockUser = (data) => useUser.mockReturnValue({ data, isLoading: false });

describe('saveInterests', () => {
  beforeEach(() => vi.clearAllMocks());

  it('gửi PUT /users/me/interests, bỏ khoảng trắng và gửi null khi không có từ khóa', async () => {
    api.put.mockResolvedValue({ data: { status: 'DONE' } });
    await saveInterests({ categoryIds: [1, 4], keywords: '  ' });
    expect(api.put).toHaveBeenCalledWith('/users/me/interests', {
      categoryIds: [1, 4],
      keywords: null,
    });
  });
});

describe('InterestOnboardingDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue({ data: CATEGORIES });
  });

  it('không hiện khi người dùng đã chọn hoặc bỏ qua', () => {
    mockUser({ needsInterestOnboarding: false, roles: ['ROLE_BIDDER'] });
    renderWithProviders(<InterestOnboardingDialog />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('không hiện với tài khoản quản trị', () => {
    mockUser({ needsInterestOnboarding: true, roles: ['ROLE_SUPER_ADMIN'] });
    renderWithProviders(<InterestOnboardingDialog />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('chọn danh mục rồi Lưu gọi PUT và đóng hộp thoại', async () => {
    mockUser({ needsInterestOnboarding: true, roles: ['ROLE_BIDDER'] });
    api.put.mockResolvedValue({ data: { status: 'DONE', categoryIds: [1, 3] } });
    const user = userEvent.setup();
    renderWithProviders(<InterestOnboardingDialog />);

    expect(await screen.findByRole('dialog', { name: 'Bạn quan tâm gì?' })).toBeInTheDocument();
    const saveButton = screen.getByRole('button', { name: 'Lưu' });
    expect(saveButton).toBeDisabled();

    await user.click(await screen.findByRole('button', { name: /Đồng hồ/ }));
    await user.click(screen.getByRole('button', { name: /Gốm sứ/ }));
    await user.type(screen.getByLabelText(/Bạn đang tìm gì cụ thể/), 'đồng hồ cơ cổ');
    await user.click(saveButton);

    await waitFor(() =>
      expect(api.put).toHaveBeenCalledWith('/users/me/interests', {
        categoryIds: [1, 3],
        keywords: 'đồng hồ cơ cổ',
      }),
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('chỉ cho chọn tối đa 5 danh mục', async () => {
    mockUser({ needsInterestOnboarding: true, roles: ['ROLE_BIDDER'] });
    const user = userEvent.setup();
    renderWithProviders(<InterestOnboardingDialog />);

    for (const name of [
      'Đồng hồ',
      'Trang sức',
      'Gốm sứ',
      'Tranh & Thư pháp',
      'Máy ảnh & Ống kính',
    ]) {
      await user.click(await screen.findByRole('button', { name: new RegExp(name) }));
    }
    expect(screen.getByText('Đã chọn 5/5')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Laptop & Máy tính/ })).toBeDisabled();
  });

  it('Bỏ qua gọi POST skip và đóng hộp thoại', async () => {
    mockUser({ needsInterestOnboarding: true, roles: ['ROLE_BIDDER'] });
    api.post.mockResolvedValue({ data: { status: 'SKIPPED' } });
    const user = userEvent.setup();
    renderWithProviders(<InterestOnboardingDialog />);

    await user.click(await screen.findByRole('button', { name: 'Bỏ qua' }));

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/users/me/interests/skip'));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});

describe('khi chưa có danh mục', () => {
  beforeEach(() => vi.clearAllMocks());

  it('không mở hộp thoại lần đầu (tránh người dùng buộc phải Bỏ qua vĩnh viễn)', async () => {
    mockUser({ needsInterestOnboarding: true, roles: ['ROLE_BIDDER'] });
    api.get.mockResolvedValue({ data: [] });
    renderWithProviders(<InterestOnboardingDialog />);

    await waitFor(() => expect(api.get).toHaveBeenCalledWith('/categories'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('trang Sở thích báo chưa có danh mục thay vì để trống', async () => {
    api.get.mockResolvedValue({ data: [] });
    renderWithProviders(<InterestsPicker />);

    expect(await screen.findByText(/chưa có danh mục nào để chọn/)).toBeInTheDocument();
  });

  it('trang Sở thích báo lỗi và cho thử lại khi API danh mục lỗi', async () => {
    api.get.mockRejectedValueOnce(new Error('network')).mockResolvedValue({ data: CATEGORIES });
    const user = userEvent.setup();
    renderWithProviders(<InterestsPicker />);

    await user.click(await screen.findByRole('button', { name: 'Thử lại' }));
    expect(await screen.findByRole('button', { name: /Đồng hồ/ })).toBeInTheDocument();
  });
});
