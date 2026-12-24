import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { RegisterAuctionModal } from './register-auction-modal';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn(), post: vi.fn() },
  getErrorMessage: (e) => e?.message,
}));

describe('RegisterAuctionModal', () => {
  it('phải tích đồng ý quy chế mới đăng ký được', async () => {
    api.post.mockResolvedValue({ data: { eligibilityStatus: 'PENDING_DEPOSIT' } });
    const onRegistered = vi.fn();
    const { user } = renderWithProviders(
      <RegisterAuctionModal
        auction={{ auctionId: 7, startingPrice: 1000000, bidIncrement: 50000 }}
        open
        onClose={vi.fn()}
        onRegistered={onRegistered}
      />,
    );

    const submit = screen.getByRole('button', { name: 'Xác nhận đăng ký tham gia' });
    expect(submit).toBeDisabled();
    expect(screen.getByRole('link', { name: 'Quy chế đấu giá' })).toHaveAttribute('href', '/rules');

    await user.click(screen.getByRole('checkbox'));
    await user.click(submit);

    await waitFor(() => expect(onRegistered).toHaveBeenCalled());
    expect(api.post).toHaveBeenCalledWith(
      '/auctions/7/register',
      { agreedToTerms: true },
      { skipErrorNotification: true },
    );
  });
});
