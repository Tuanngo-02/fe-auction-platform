import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/testing/test-utils';

import SellerPortalRoot from './root';

const mockUseUser = vi.fn();

vi.mock('@/lib/auth', () => ({
  ProtectedRoute: ({ children }) => <>{children}</>,
  useUser: () => mockUseUser(),
  useLogout: () => ({ mutate: vi.fn(), isPending: false }),
}));

describe('SellerPortalRoot', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('hiển thị trang không có quyền khi Bidder không có ROLE_SELLER', () => {
    mockUseUser.mockReturnValue({
      data: {
        userId: 2,
        fullName: 'Nguyễn Văn Bidder',
        roles: ['ROLE_BIDDER'],
        authorities: ['ROLE_BIDDER'],
      },
      isLoading: false,
    });

    renderWithProviders(<SellerPortalRoot />, { route: '/seller/products' });

    expect(screen.getByText('Không có quyền truy cập')).toBeInTheDocument();
    const homeLink = screen.getByRole('link', { name: 'Về trang chủ' });
    expect(homeLink).toHaveAttribute('href', '/');
  });

  it('hiển thị SellerLayout khi tài khoản có ROLE_SELLER', () => {
    mockUseUser.mockReturnValue({
      data: {
        userId: 3,
        fullName: 'Người bán Uy tín',
        roles: ['ROLE_SELLER', 'ROLE_BIDDER'],
      },
      isLoading: false,
    });

    renderWithProviders(<SellerPortalRoot />, { route: '/seller/products' });

    expect(screen.getByRole('navigation', { name: 'Điều hướng người bán' })).toBeInTheDocument();
    expect(screen.queryByText('Không có quyền truy cập')).not.toBeInTheDocument();
  });
});
